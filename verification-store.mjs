import {randomUUID} from 'node:crypto';

export class Failure extends Error {}
const kinds = new Map([['create_post','post'], ['create_comment','comment'],
  ['reply_comment','comment'], ['create_submolt','submolt']]);
const usable = code => typeof code === 'string' && code.length <= 512 &&
  code.trim().length > 0 && !/redacted|^\*+$/i.test(code);

// One stdio transport and one fixed account per process. Never persist codes.
export class VerificationStore {
  #pending = new Map();
  #closed = new Map();

  #close(ref, reason) {
    this.#pending.delete(ref);
    if (this.#closed.size >= 128) this.#closed.delete(this.#closed.keys().next().value);
    this.#closed.set(ref, reason);
  }

  prune() {
    for (const [ref, item] of this.#pending) {
      if (item.deadline <= Date.now()) this.#close(ref, 'CHALLENGE_EXPIRED');
    }
  }

  list() {
    this.prune();
    return {pending: Array.from(this.#pending.values(), item => item.view)};
  }

  capture(name, body) {
    const kind = kinds.get(name);
    if (!kind) return body;
    const data = body.data ?? body;
    const content = data[kind] ?? data;
    const v = content.verification ?? data.verification ?? body.verification;
    if (!v && !body.verification_required && !data.verification_required &&
        (content.verification_status ?? content.verificationStatus) !== 'pending') return body;
    const result = {...body, published:false, verification_required:true};
    const fail = verification_error => ({...result, verification_error});
    const code = v?.verification_code ?? v?.verificationCode;
    const text = v?.challenge_text ?? v?.challengeText;
    const expiry = v?.expires_at ?? v?.expiresAt;
    if (!usable(code) || typeof text !== 'string' || !text.trim() || text.length > 8192 ||
        text.includes(code) || typeof expiry !== 'string') return fail('CHALLENGE_UNAVAILABLE');
    const end = Date.parse(expiry.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00'));
    if (!Number.isFinite(end)) return fail('CHALLENGE_UNAVAILABLE');
    if (end <= Date.now()) return fail('CHALLENGE_EXPIRED');
    this.prune();
    if (this.#pending.size >= 64) return fail('CHALLENGE_STORE_FULL');
    const deadline = Math.min(end, Date.now()+300000);
    const reference = 'challenge-' + randomUUID();
    const view = {reference, content_type:kind, content_id:content.id ?? data.content_id,
      challenge_text:text, expires_at:new Date(deadline).toISOString(), answer_format:'decimal_2_places'};
    this.#pending.set(reference, {view, code, deadline});
    return {...result, verification:view, next_action:{tool:'moltbook_verify'}};
  }

  take({reference, verification_code, answer}) {
    if (!!reference === !!verification_code) throw new Failure('Supply exactly one of reference or verification_code');
    if (!reference) {
      if (!usable(verification_code)) throw new Failure('REDACTED_INPUT');
      return {verification_code, answer};
    }
    this.prune();
    const item = this.#pending.get(reference);
    if (!item) throw new Failure(this.#closed.get(reference) ?? 'CHALLENGE_NOT_FOUND');
    // Consume before any await: a timeout is not permission to submit twice.
    this.#close(reference, 'CHALLENGE_ALREADY_USED');
    return {verification_code:item.code, answer};
  }
}
