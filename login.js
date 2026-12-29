(async function () {
    if (window.Portal && (Portal.LOCAL_MODE || Portal.OPEN_ACCESS)) {
        window.location.replace('portal.html#materials');
        return;
    }

    document.querySelector(".login").hidden = false;
    if (!window.Portal || !Portal.isConfigured()) {
        if (window.Portal) Portal.showUnconfiguredBanner();
        return;
    }

    try {
        await Portal.prepareClient();
    } catch {
        document.getElementById('login-error').textContent = 'Could not load login. Please refresh.';
        document.getElementById('login-submit').disabled = true;
        return;
    }

    // Already logged in? Straight to the dashboard.
    (async function () {
        const session = await Portal.getSession();
        if (session) window.location.href = 'portal.html#materials';
    })();

    const form = document.getElementById('login-form');
    const errorBox = document.getElementById('login-error');
    const submitBtn = document.getElementById('login-submit');

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        errorBox.textContent = '';
        submitBtn.disabled = true;
        submitBtn.textContent = 'Logging in…';

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const result = await Portal.login(email, password);

        if (result.error) {
            errorBox.textContent = result.error;
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
            return;
        }

        window.location.href = 'portal.html#materials';
    });
})();
