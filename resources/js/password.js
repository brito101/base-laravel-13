/**
 * Password field helpers for <x-password-input>:
 * - show/hide toggle ([data-password-toggle="<input id>"])
 * - live rule checklist + strength meter ([data-password-strength-for="<input id>"])
 * Rules mirror the FormRequest regex: (?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[\W_]).{8,}
 */
const RULES = {
    length: (v) => v.length >= 8,
    upper: (v) => /[A-Z]/.test(v),
    lower: (v) => /[a-z]/.test(v),
    number: (v) => /\d/.test(v),
    special: (v) => /[\W_]/.test(v),
};

const LEVELS = [
    { max: 2, label: 'Fraca', cls: 'bg-danger', text: 'text-danger' },
    { max: 3, label: 'Razoável', cls: 'bg-warning', text: 'text-warning' },
    { max: 4, label: 'Boa', cls: 'bg-info', text: 'text-info' },
    { max: 5, label: 'Forte', cls: 'bg-success', text: 'text-success' },
];

function updateStrength(input, box) {
    const value = input.value;

    if (!value) {
        box.classList.add('d-none');
        return;
    }
    box.classList.remove('d-none');

    let passed = 0;
    Object.entries(RULES).forEach(([rule, test]) => {
        const ok = test(value);
        if (ok) passed++;
        const icon = box.querySelector(`[data-rule="${rule}"] i`);
        if (icon) {
            icon.className = ok
                ? 'bi bi-check-circle text-success me-1'
                : 'bi bi-x-circle text-danger me-1';
        }
    });

    // Bonus for longer passwords once all rules pass
    let score = passed;
    if (passed === 5 && value.length < 12) score = 4;

    const level = LEVELS.find((l) => score <= l.max) ?? LEVELS[LEVELS.length - 1];
    const bar = box.querySelector('.progress-bar');
    if (bar) {
        bar.style.width = `${(score / 5) * 100}%`;
        bar.className = `progress-bar ${level.cls}`;
    }

    const label = box.querySelector('[data-strength-label]');
    if (label) {
        label.textContent = `Força: ${level.label}`;
        label.className = `d-block mt-1 fw-semibold ${level.text}`;
    }
}

function init() {
    document.querySelectorAll('[data-password-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.passwordToggle);
            if (!input) return;
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            const text = show ? 'Ocultar senha' : 'Mostrar senha';
            btn.title = text;
            btn.setAttribute('aria-label', text);
            const icon = btn.querySelector('i');
            if (icon) icon.className = show ? 'bi bi-eye-slash' : 'bi bi-eye';
        });
    });

    document.querySelectorAll('[data-password-strength]').forEach((input) => {
        const box = document.querySelector(`[data-password-strength-for="${input.id}"]`);
        if (!box) return;
        input.addEventListener('input', () => updateStrength(input, box));
        updateStrength(input, box);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
