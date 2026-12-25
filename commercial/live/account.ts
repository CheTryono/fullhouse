export type LiveAccountView = {
  plan: 'premium' | 'free';
  payment: { state: string; renews: boolean; paidUntilMs: number; periodEndMs?: number } | null;
};

export function mountLiveAccount(
  root: HTMLElement,
  read?: () => Promise<LiveAccountView>,
  active: () => boolean = () => false
) {
  const heading = document.createElement('h1');
  heading.textContent = 'Mi cuenta';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = 'Las suscripciones todavía están cerradas.';
  root.replaceChildren(heading, status);

  // The closed compilation does not provide an endpoint or collect tokens.
  if (!read) return () => root.replaceChildren();

  const refresh = document.createElement('button');
  refresh.type = 'button';
  refresh.textContent = 'Comprobar plan';
  root.append(refresh);
  let generation = 0;
  refresh.onclick = async () => {
    if (!active()) return;
    const requested = ++generation;
    refresh.disabled = true;
    status.textContent = 'Comprobando tu plan.';
    try {
      const view = await read();
      if (requested !== generation || !active()) return;
      if (view.plan !== 'premium' && view.plan !== 'free') throw Error('Plan no verificable.');
      const date=(ms:number|undefined)=>Number.isSafeInteger(ms)&&ms!>0&&ms!<=8640000000000000?
        new Intl.DateTimeFormat('es-MX',{dateStyle:'long',timeZone:'America/Mexico_City'}).format(ms):'';
      const validUntil=date(view.payment?.paidUntilMs);
      const renewal=date(view.payment?.periodEndMs);
      status.textContent = view.plan === 'free' ? 'Plan Gratis.' : [
        'Plan Premium.',
        validUntil?'Vigencia confirmada hasta el '+validUntil+'.':'',
        view.payment?.renews===false?'Renovación cancelada.':view.payment?.renews===true&&renewal?'Renovación prevista para el '+renewal+'.':''
      ].filter(Boolean).join(' ');
    } catch {
      if (requested === generation && active()) status.textContent = 'No se pudo confirmar tu plan.';
    } finally {
      if (requested === generation) refresh.disabled = false;
    }
  };
  return () => {
    generation++;
    root.replaceChildren();
  };
}
