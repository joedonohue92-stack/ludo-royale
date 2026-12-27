(() => {
  const form = document.getElementById('delete-form');
  const emailInput = document.getElementById('delete-email');
  const passwordInput = document.getElementById('delete-password');
  const confirmBox = document.getElementById('delete-confirm');
  const confirmEmail = document.getElementById('confirm-email');
  const confirmBtn = document.getElementById('delete-confirm-btn');
  const cancelBtn = document.getElementById('delete-cancel-btn');
  const errorEl = document.getElementById('delete-error');
  const doneEl = document.getElementById('delete-done');
  if (
    !form ||
    !emailInput ||
    !passwordInput ||
    !confirmBox ||
    !confirmEmail ||
    !confirmBtn ||
    !cancelBtn ||
    !errorEl ||
    !doneEl
  ) {
    return;
  }

  let pending = false;
  let request = null;

  const showError = (message) => {
    errorEl.textContent = message;
  };

  const setPending = (value) => {
    pending = value;
    confirmBtn.disabled = value;
    cancelBtn.disabled = value;
    confirmBtn.textContent = value ? 'Deleting…' : 'Yes, delete my account';
  };

  const closeConfirm = () => {
    confirmBox.hidden = true;
    request = null;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (pending) return;
    showError('');
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (!email || !password) {
      showError('Enter your email address and password.');
      return;
    }
    request = { email, password };
    confirmEmail.textContent = email;
    confirmBox.hidden = false;
    confirmBtn.focus();
  });

  cancelBtn.addEventListener('click', () => {
    if (pending) return;
    closeConfirm();
    showError('');
    passwordInput.value = '';
    passwordInput.focus();
  });

  confirmBtn.addEventListener('click', async () => {
    if (pending || !request) return;
    setPending(true);
    showError('');
    try {
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        closeConfirm();
        setPending(false);
        passwordInput.value = '';
        showError(body.error || 'Something went wrong. Please try again.');
        return;
      }
      form.hidden = true;
      closeConfirm();
      doneEl.hidden = false;
      doneEl.focus();
    } catch {
      closeConfirm();
      setPending(false);
      showError('Could not reach the server. Check your connection and try again.');
    }
  });
})();
