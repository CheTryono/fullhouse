export type LiveAccountView = {
  plan: 'premium' | 'free';
  payment: { state: string; renews: boolean; paidUntilMs: number } | null;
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
      status.textContent = view.plan === 'free' ? 'Plan Gratis.' :
        view.payment?.renews === false ? 'Premium. Renovación cancelada.' : 'Plan Premium.';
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
