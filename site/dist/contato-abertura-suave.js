"use strict";
/* global React, ReactDOM */
(() => {
    const { useEffect, useRef, useState } = React;
    const designs = [
        ['essencial', 'Essencial'], ['lateral', 'Oferta à esquerda'], ['faixa', 'Faixa azul'], ['foto', 'Foto em destaque'],
        ['compacta', 'Ficha compacta'], ['escolhas', 'Preferências primeiro'], ['etapas', 'Duas etapas'],
        ['resumo', 'Resumo à direita'], ['mensagem', 'Mensagem primeiro'], ['painel', 'Painel lateral']
    ];
    const choices = [
        ['used', 'Meu usado como entrada', 'O cliente quer usar seu veículo usado como entrada.'],
        ['finance', 'Vou financiar', 'O cliente quer financiar.'],
        ['cash', 'Vou pagar à vista', 'O cliente quer pagar à vista.']
    ];
    const marks = {
        close: React.createElement("path", { d: "m5 5 14 14M19 5 5 19" }),
        down: React.createElement("path", { d: "m6 9 6 6 6-6" }),
        nome: React.createElement(React.Fragment, null,
            React.createElement("circle", { cx: "12", cy: "7.5", r: "3.5" }),
            React.createElement("path", { d: "M4.8 20c.2-4.2 2.7-6.4 7.2-6.4s7 2.2 7.2 6.4" })),
        email: React.createElement(React.Fragment, null,
            React.createElement("rect", { x: "2.5", y: "5", width: "19", height: "14", rx: "3" }),
            React.createElement("path", { d: "m4 7 8 6 8-6" })),
        telefone: React.createElement("path", { d: "M6.3 3.5 9 3l2 5-2.3 1.9a14 14 0 0 0 5.4 5.4L16 13l5 2-.5 2.7a3.5 3.5 0 0 1-4.1 2.8A19.8 19.8 0 0 1 3.5 7.6a3.5 3.5 0 0 1 2.8-4.1Z" }),
        mensagem: React.createElement(React.Fragment, null,
            React.createElement("path", { d: "M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" }),
            React.createElement("path", { d: "M7.5 8.5h9m-9 4h6" })),
        used: React.createElement(React.Fragment, null,
            React.createElement("path", { d: "m4 11 2-5h12l2 5 1 2v5h-3v-2H6v2H3v-5zM5 11h14" }),
            React.createElement("path", { d: "M7 13.5h2m6 0h2" })),
        finance: React.createElement(React.Fragment, null,
            React.createElement("rect", { x: "3", y: "5", width: "18", height: "16", rx: "3" }),
            React.createElement("path", { d: "M7 3v4m10-4v4M3 10h18m-13 5h2m3 0h3" })),
        cash: React.createElement(React.Fragment, null,
            React.createElement("rect", { x: "3", y: "6", width: "18", height: "12", rx: "2" }),
            React.createElement("circle", { cx: "12", cy: "12", r: "3" }),
            React.createElement("path", { d: "M6 12h.5M17.5 12h.5" })),
        next: React.createElement("path", { d: "M4 12h15m-6-6 6 6-6 6" }), check: React.createElement("path", { d: "m4 13 5 5L20 6" })
    };
    function Icon({ name }) {
        return React.createElement("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, marks[name]);
    }
    function ValidationToast({ notice, id }) {
        const bubble = useRef(null);
        React.useLayoutEffect(() => {
            const el = bubble.current, viewport = window.visualViewport;
            function position() {
                const covered = viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0;
                el.style.setProperty('--jc-covered', covered + 'px');
            }
            position();
            el.hidden = false;
            el.showPopover?.();
            viewport?.addEventListener('resize', position);
            viewport?.addEventListener('scroll', position);
            const timer = setTimeout(() => { el.hidePopover?.(); el.hidden = true; }, 5200);
            return () => {
                clearTimeout(timer);
                viewport?.removeEventListener('resize', position);
                viewport?.removeEventListener('scroll', position);
                el.hidePopover?.();
            };
        }, [notice.text, notice.sequence]);
        return React.createElement(React.Fragment, null,
            React.createElement("span", { id: id, hidden: true }, notice.text),
            React.createElement("div", { ref: bubble, className: "jc-toast", popover: "manual", role: "alert", "aria-atomic": "true", "data-field": notice.name },
                React.createElement("span", { className: "jc-toast-icon", "aria-hidden": "true" },
                    React.createElement(Icon, { name: notice.name })),
                React.createElement("span", null, notice.text)));
    }
    // Keep the actual text and its line breaks. Only the paint changes behind the proposal.
    function markBackdropText(dialog) {
        const marked = new Set();
        for (const section of dialog.parentElement.children) {
            if (section === dialog || section.matches('dialog,script,style'))
                continue;
            const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) {
                const host = node.parentElement;
                if (node.textContent.trim() && host instanceof HTMLElement && !marked.has(host)
                    && !host.closest('dialog,script,style,[hidden],.j-sr,.j-skip'))
                    marked.add(host);
            }
        }
        for (const host of marked)
            host.setAttribute('data-jc-skeleton', '');
        return () => { for (const host of marked)
            host.removeAttribute('data-jc-skeleton'); };
    }
    function Dialog({ children, onClose, label, className = '', quiet = false, closing = false }) {
        const ref = useRef(null);
        React.useLayoutEffect(() => {
            const dialog = ref.current;
            const heading = dialog.querySelector('h2');
            if (heading && /\bjc-(?:whatsapp|proposal-box)\b/.test(className)) {
                heading.setAttribute('tabindex','-1');
                heading.setAttribute('autofocus','');
            }
            dialog.showModal();
            if (heading?.hasAttribute('autofocus') && document.activeElement !== heading)
                heading.focus({preventScroll:true});
            const restore = quiet ? markBackdropText(dialog) : null;
            return () => { restore?.(); dialog.close(); };
        }, [quiet]);
        return ReactDOM.createPortal(React.createElement("dialog", { ref: ref, className: 'j-contact-box ' + className, "aria-label": label, "data-closing": closing || undefined, onCancel: e => { e.preventDefault(); onClose(); }, onClick: e => { if (e.target === ref.current)
                onClose(); } }, /\bjc-(?:whatsapp|proposal-box)\b/.test(className) && React.createElement("div", {className:"jc-mobile-close",style:{display:"none"}}, React.createElement(Close,{onClose})), children), document.getElementById('jorlan-veiculos-app'));
    }
    function Close({ onClose }) {
        return React.createElement("button", { type: "button", className: "jc-close", "aria-label": "Fechar janela", onClick: onClose },
            React.createElement("span", null, "Fechar"),
            React.createElement(Icon, { name: "close" }));
    }
    function Identity({ data }) {
        return React.createElement("img", { className: "jc-mark", src: data.base + 'assets/jorlan.png', width: "370", height: "70", alt: "Jorlan Chevrolet" });
    }
    function Vehicle({ context }) {
        return React.createElement("div", { className: "jc-vehicle" },
            React.createElement("div", null,
                React.createElement("strong", null, context.name),
                context.price && React.createElement("span", null, context.price),
                context.store && React.createElement("small", null, context.store)),
            context.image && React.createElement("img", { src: context.image, alt: "" }));
    }
    function WhatsApp({ data, context, onClose }) {
        const [message, setMessage] = useState(() => {
            if(!matchMedia("(max-width:600px)").matches || context.message.length<120)return context.message;
            const city=data.shortCity ? " "+data.shortCity : "";
            return "Olá, Jorlan"+city+"! Quero saber mais sobre "+context.name+".";
        });
        const [details, setDetails] = useState(null);
        const [name, setName] = useState('');
        const [phone, setPhone] = useState('');
        const errorId = React.useId(), heading = useRef(null);
        const [error, setError] = useState(null);
        const errorCount = useRef(0);
        function submitContact(event) {
            event.preventDefault();
            const cleanName = name.trim().replace(/\s+/g, ' ');
            const digits = phone.replace(/\D/g, '');
            const local = digits.length > 11 && digits.startsWith('55') ? digits.slice(2) : digits;
            const invalid = !/\p{L}/u.test(cleanName) ? ['nome', 'Informe seu nome.'] :
                !/^\+?[\d ().-]+$/.test(phone.trim()) || !/^[1-9]\d(?:[2-5]\d{7}|9\d{8})$/.test(local)
                    ? ['telefone', 'Informe um telefone válido com DDD.'] : null;
            setError(invalid ? { name: invalid[0], text: invalid[1], sequence: ++errorCount.current } : null);
            if (invalid) {
                const field = event.currentTarget.elements[invalid[0]];
                field.focus({ preventScroll: true });
                field.scrollIntoView({ block: 'nearest', behavior: 'instant' });
                return;
            }
            const tail = local.slice(2);
            setDetails({ name: cleanName, phone: '(' + local.slice(0, 2) + ') ' + tail.slice(0, -4) + '-' + tail.slice(-4) });
        }
        useEffect(() => { if (details) heading.current?.focus({ preventScroll: true }); }, [details]);
        const [paused, setPaused] = useState(false);
        const [left, setLeft] = useState(5000);
        const noticeId = React.useId(), [notice, setNotice] = useState(null);
        const remaining = useRef(5000), deadline = useRef(0), done = useRef(false), manualPause = useRef(false);
        const url = details && 'https://wa.me/' + context.phone + '?text=' +
            encodeURIComponent(message.trim() + '\n\nNome: ' + details.name + '\nTelefone: ' + details.phone);
        const action = useRef(null);
        const [redirected, setRedirected] = useState(false);
        function pause() {
            manualPause.current = true;
            if (deadline.current)
                remaining.current = Math.max(0, deadline.current - performance.now());
            deadline.current = 0;
            setLeft(remaining.current);
            setPaused(true);
        }
        function finishEditing() {
            if (!message.trim()) {
                setNotice(previous => ({ name: 'mensagem', text: 'Escreva sua mensagem para continuar.', sequence: (previous?.sequence || 0) + 1 }));
                return;
            }
            remaining.current = 5000;
            setLeft(5000);
            setRedirected(false);
            manualPause.current = false;
            setPaused(false);
        }
        useEffect(() => {
            if (!details || paused || done.current || redirected)
                return;
            function stopClock() {
                if (deadline.current)
                    remaining.current = Math.max(0, deadline.current - performance.now());
                deadline.current = 0;
            }
            function tick() {
                if (document.hidden || manualPause.current || done.current || !deadline.current)
                    return;
                const next = Math.max(0, deadline.current - performance.now());
                setLeft(next);
                if (next === 0 && action.current?.href) {
                    stopClock();
                    clearInterval(timer);
                    setRedirected(true);
                    // Same-tab HTTPS navigation: no delayed popup or app-scheme dependency.
                    window.location.assign(action.current.href);
                }
            }
            function sync() {
                if (document.hidden)
                    stopClock();
                else if (!deadline.current)
                    deadline.current = performance.now() + remaining.current;
            }
            sync();
            const timer = setInterval(tick, 75);
            document.addEventListener('visibilitychange', sync);
            return () => { clearInterval(timer); document.removeEventListener('visibilitychange', sync); stopClock(); };
        }, [details, paused, redirected]);
        const [closing,setClosing]=useState(false), closingTimer=useRef(null);
        useEffect(()=>()=>clearTimeout(closingTimer.current),[]);
        function dismiss() {
            if(done.current)return;
            done.current = true;
            if(matchMedia('(max-width:600px) and (prefers-reduced-motion:no-preference)').matches){
                setClosing(true);closingTimer.current=setTimeout(onClose,195);
            }else onClose();
        }
        const seconds = Math.ceil(left / 1000);
        return React.createElement(Dialog, { label: "Consultar pelo WhatsApp", onClose: dismiss, className: "jc-whatsapp", closing },
            React.createElement("div", { className: "jc-wa-inner" },
                React.createElement("header", { className: "jc-brand-row" },
                    React.createElement(Identity, { data: data }),
                    React.createElement(Close, { onClose: dismiss })),
                React.createElement("div", { className: "jc-heading" },
                    React.createElement("h2", { ref: heading, tabIndex: -1 },
                        "Vamos falar do seu ",
                        data.word,
                        "?"),
                    React.createElement("p", null,
                        "Fale com a equipe de vendas da Jorlan ",
                        data.shortCity,
                        ".")),
                React.createElement(Vehicle, { context: context }),
                !details ? React.createElement("form", { className: "jc-wa-contact-form", noValidate: true, onSubmit: submitContact },
                    React.createElement("label", { className: "jc-field" }, "Seu nome",
                        React.createElement("input", { name: "nome", autoComplete: "name", placeholder: "Nome e sobrenome", required: true, maxLength: 100, value: name, onChange: e => { setName(e.target.value); setError(null); }, "aria-invalid": error?.name === 'nome' || undefined, "aria-describedby": error?.name === 'nome' ? errorId : undefined })),
                    React.createElement("label", { className: "jc-field" }, "Seu telefone",
                        React.createElement("input", { name: "telefone", type: "tel", autoComplete: "tel", placeholder: "(31) 99999-9999", required: true, maxLength: 24, value: phone, onChange: e => { setPhone(e.target.value); setError(null); }, "aria-invalid": error?.name === 'telefone' || undefined, "aria-describedby": error?.name === 'telefone' ? errorId : undefined })),
                    React.createElement("p", { className: "jc-wa-note" }, "Seu nome e telefone serão incluídos na mensagem que você poderá enviar no WhatsApp."),
                    React.createElement("button", { className: "jc-primary jc-green", type: "submit" }, "Continuar para o WhatsApp"))
                : React.createElement(React.Fragment, null,
                React.createElement("label", { className: "jc-field" },
                    "Sua mensagem",
                    React.createElement("textarea", { rows: "3", value: message, onFocus: pause, onBlur: finishEditing, "aria-invalid": notice ? true : undefined, "aria-describedby": notice ? noticeId : undefined, onChange: e => { pause(); setMessage(e.target.value); if (e.target.value.trim())
                            setNotice(null); } })),
                React.createElement("div", { className: "jc-wa-actions" },
                    React.createElement("a", { className: "jc-primary jc-green", ref: action, href: message.trim() ? url : undefined, "aria-disabled": !message.trim(), onClick: e => {
                            if (done.current || !message.trim()) e.preventDefault();
                        } },
                        React.createElement("img", { src: data.base + 'assets/whatsapp.png', alt: "", width: "22", height: "22" }),
                        "Abrir WhatsApp agora"),
                    React.createElement("div", { className: "jc-clock" },
                        React.createElement("svg", { "aria-hidden": "true", width: "21", height: "21", viewBox: "0 0 24 24" },
                            React.createElement("circle", { cx: "12", cy: "12", r: "9", fill: "none", stroke: "#dbe6ed", strokeWidth: "3" }),
                            React.createElement("circle", { cx: "12", cy: "12", r: "9", pathLength: "100", fill: "none", stroke: "#2177b7", strokeWidth: "3", strokeLinecap: "round", transform: "rotate(-90 12 12)", strokeDasharray: "100", strokeDashoffset: 100 * (1 - left / 5000) })),
                        React.createElement("span", null, paused ? 'Contagem pausada durante a edição' : redirected ? 'Se o WhatsApp não abrir, toque no botão acima.' : React.createElement(React.Fragment, null,
                            "Abrindo em ",
                            React.createElement("b", null,
                                seconds,
                                " ",
                                seconds === 1 ? 'segundo' : 'segundos'))))))),
            error && React.createElement(ValidationToast, { key: error.sequence, notice: error, id: errorId }),
            notice && React.createElement(ValidationToast, { key: notice.sequence, notice: notice, id: noticeId }));
    }
    function intentSelected(form, id) { return id === 'used' ? form.used : form.payment === id; }
    function leadMessage(form) {
        const intentions = choices.filter(([id]) => intentSelected(form, id)).map(([, , line]) => line);
        return [form.message.trim(), intentions.join('\n')].filter(Boolean).join('\n\n');
    }
    const blankForm = { name: '', email: '', phone: '', store: '', message: '', used: false, payment: '' };
    function StoreSelect({ stores, value, onChange }) {
        const id = React.useId(), root = useRef(null), trigger = useRef(null), list = useRef(null);
        const options = ['', ...stores.map(store => store.name)];
        const label = name => name || 'Ainda não definido';
        const selected = Math.max(0, options.indexOf(value));
        const [open, setOpen] = useState(false), [active, setActive] = useState(selected);
        const [placement, setPlacement] = useState({ up: false, height: 224 });
        const typeahead = useRef({ text: '', time: 0 });
        function show(index = selected) {
            const rect = trigger.current.getBoundingClientRect(), bounds = root.current.closest('dialog').getBoundingClientRect();
            const above = rect.top - Math.max(0, bounds.top) - 12, below = Math.min(innerHeight, bounds.bottom) - rect.bottom - 12;
            const up = below < options.length * 44 + 12 && above > below;
            setPlacement({ up, height: Math.max(64, Math.min(242, up ? above : below)) });
            setActive(index);
            setOpen(true);
        }
        function commit(index) { onChange(options[index]); setOpen(false); }
        function keys(e) {
            switch (e.key) {
                case 'Escape':
                    if (!open)
                        return;
                    e.preventDefault();
                    e.stopPropagation();
                    setOpen(false);
                    return;
                case 'Tab':
                    if (open)
                        setOpen(false);
                    return;
                case 'ArrowDown':
                case 'ArrowUp':
                    e.preventDefault();
                    if (!open)
                        show();
                    else
                        setActive(Math.max(0, Math.min(options.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))));
                    return;
                case 'Home':
                case 'End': {
                    e.preventDefault();
                    const index = e.key === 'Home' ? 0 : options.length - 1;
                    if (open)
                        setActive(index);
                    else
                        show(index);
                    return;
                }
                case 'Enter':
                case ' ':
                    e.preventDefault();
                    if (open)
                        commit(active);
                    else
                        show();
                    return;
            }
            if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey)
                return;
            const now = performance.now(), buffer = typeahead.current;
            buffer.text = (now - buffer.time < 650 ? buffer.text : '') + e.key.toLocaleLowerCase('pt-BR');
            buffer.time = now;
            const index = options.findIndex(s => label(s).toLocaleLowerCase('pt-BR').replace(/^jorlan /, '').startsWith(buffer.text));
            if (index >= 0) {
                e.preventDefault();
                if (open)
                    setActive(index);
                else
                    show(index);
            }
        }
        useEffect(() => {
            if (!open)
                return;
            function outside(e) { if (!root.current.contains(e.target))
                setOpen(false); }
            document.addEventListener('pointerdown', outside);
            return () => document.removeEventListener('pointerdown', outside);
        }, [open]);
        React.useLayoutEffect(() => {
            if (!open)
                return;
            const panel = list.current, item = panel.children[active];
            if (item.offsetTop < panel.scrollTop)
                panel.scrollTop = item.offsetTop;
            else if (item.offsetTop + item.offsetHeight > panel.scrollTop + panel.clientHeight)
                panel.scrollTop = item.offsetTop + item.offsetHeight - panel.clientHeight;
        }, [open, active]);
        return React.createElement("div", { className: "jc-field jc-store-field", ref: root },
            React.createElement("label", { htmlFor: id, id: id + '-label' }, "Loja de prefer\u00EAncia"),
            React.createElement("button", { ref: trigger, type: "button", role: "combobox", id: id, "aria-labelledby": id + '-label', "aria-expanded": open, "aria-haspopup": "listbox", "aria-controls": id + '-list', "aria-activedescendant": open ? id + '-' + active : undefined, onClick: () => open ? setOpen(false) : show(), onKeyDown: keys, onBlur: () => setOpen(false) },
                React.createElement("span", null, label(value)),
                React.createElement(Icon, { name: "down" })),
            React.createElement("input", { type: "hidden", name: "loja", value: value }),
            React.createElement("ul", { ref: list, id: id + '-list', className: "jc-store-options", role: "listbox", "aria-labelledby": id + '-label', hidden: !open, "data-up": placement.up, style: { maxHeight: placement.height } }, options.map((name, i) => React.createElement("li", { key: name, id: id + '-' + i, role: "option", "aria-selected": i === selected, "data-active": i === active, onPointerMove: () => setActive(i), onMouseDown: e => e.preventDefault(), onClick: () => commit(i) },
                React.createElement("span", null, label(name)),
                i === selected && React.createElement(Icon, { name: "check" })))));
    }
    function fieldNotice(input) {
        if (input.name === 'nome' && !input.value.trim())
            return 'Preencha seu nome.';
        if (input.name === 'email') {
            if (!input.value.trim())
                return 'Preencha seu e-mail.';
            if (input.validity.typeMismatch)
                return 'Confira seu e-mail. Exemplo: nome@dominio.com.';
        }
        if (input.name === 'telefone' && (!/^[+\d\s().-]+$/.test(input.value) || !/^(55)?\d{10,11}$/.test(input.value.replace(/\D/g, ''))))
            return 'Informe seu telefone com DDD.';
        return '';
    }
    function ProposalBody({ data, context, design = 'essencial', onClose, mini = false }) {
        const [form, setForm] = useState(blankForm), [step, setStep] = useState(1), [review, setReview] = useState(null);
        const twoSteps = design === 'etapas';
        const heading = useRef(null);
        const noticeId = React.useId(), [notice, setNotice] = useState(null);
        useEffect(() => { if (review || (twoSteps && step === 2))
            heading.current?.focus({ preventScroll: true }); }, [step, review, twoSteps]);
        function field(key, value) { setForm(old => ({ ...old, [key]: value })); }
        function changeContact(key, input) {
            let value=input.value;
            if(key==="phone" && matchMedia("(max-width:600px)").matches && /^[+\d\s().-]*$/.test(value)){
                const digits=value.replace(/\D/g,"");
                const hasCountry=value.startsWith("+55")||digits.length>=12&&digits.startsWith("55");
                const local=(hasCountry?digits.slice(2):digits).slice(0,11);
                const head=local.slice(0,2), tail=local.slice(2);
                const split=tail.startsWith("9")?5:4;
                value=(hasCountry?"+55 ":"")+(head?"("+head+(head.length===2?")":""):"")+(tail?" "+tail.slice(0,split)+(tail.length>split?"-"+tail.slice(split):""):"");
                if(input.value.startsWith("+") && digits.length<2)value="+"+digits;
                const previous=form.phone;
                if(input.matches(":focus")&& input.selectionStart===input.value.length && digits===previous.replace(/\D/g,"") && input.value.length<previous.length){
                    const end=value.search(/[^0-9]*$/);
                    value=end>0?value.slice(0,end-1).replace(/[ ()-]+$/,""):"";
                }
            }
            field(key, value);
            if (notice?.name === input.name) {
                const text = fieldNotice(input);
                setNotice(text ? { ...notice, text } : null);
            }
        }
        function feedback(name) {
            return notice?.name === name ? { 'aria-invalid': true, 'aria-describedby': noticeId } : {};
        }
        function choose(id) { setForm(old => id === 'used' ? { ...old, used: !old.used } : { ...old, payment: old.payment === id ? '' : id }); }
        function submit(e) {
            e.preventDefault();
            for (const input of e.currentTarget.querySelectorAll('input[required]')) {
                const text = fieldNotice(input);
                if (!text)
                    continue;
                setNotice(current => ({ name: input.name, text, sequence: (current?.sequence || 0) + 1 }));
                input.focus({ preventScroll: true });
                input.scrollIntoView({ block: 'nearest', behavior: 'instant' });
                return;
            }
            setNotice(null);
            if (twoSteps && step === 1) {
                setStep(2);
                return;
            }
            setReview({ nome: form.name.trim(), email: form.email.trim(), telefone: form.phone.trim(), loja: form.store,
                oferta: context.name, valor: context.price, ofertaId: context.id, mensagem: leadMessage(form) });
        }
        const details = React.createElement("div", { className: "jc-fields" },
            React.createElement("label", { className: "jc-field" },
                "Seu nome",
                React.createElement("input", { required: true, autoComplete: mini ? 'off' : 'name', name: "nome", value: form.name, ...feedback('nome'), onChange: e => changeContact('name', e.target), placeholder: "Nome e sobrenome" })),
            React.createElement("label", { className: "jc-field" },
                "Seu e-mail",
                React.createElement("input", { required: true, type: "email", autoComplete: mini ? 'off' : 'email', name: "email", value: form.email, ...feedback('email'), onChange: e => changeContact('email', e.target), placeholder: "voce@exemplo.com" })),
            React.createElement("label", { className: "jc-field" },
                "Seu telefone",
                React.createElement("input", { required: true, type: "tel", autoComplete: mini ? 'off' : 'tel', name: "telefone", value: form.phone, placeholder: "(31) 99999-9999", ...feedback('telefone'), onChange: e => changeContact('phone', e.target) })),
            React.createElement(StoreSelect, { stores: data.stores, value: form.store, onChange: value => field('store', value) }));
        const messageField = React.createElement("label", { className: "jc-field jc-message" },
            React.createElement("span", null,
                "Sua mensagem ",
                React.createElement("small", null, "(opcional)")),
            React.createElement("textarea", { name: "mensagem", rows: "2", value: form.message, onChange: e => field('message', e.target.value), placeholder: "O que voc\u00EA gostaria de saber sobre a oferta?" }));
        const intent = React.createElement("fieldset", { className: "jc-intents" },
            React.createElement("legend", null, "Como voc\u00EA pretende comprar?"),
            React.createElement("div", null, choices.map(([id, label]) => React.createElement("button", { key: id, type: "button", "aria-pressed": intentSelected(form, id), onClick: () => choose(id) },
                React.createElement("span", { className: "jc-choice-icons", "aria-hidden": "true" },
                    React.createElement(Icon, { name: id }),
                    React.createElement("i", null, intentSelected(form, id) && React.createElement(Icon, { name: "check" }))),
                React.createElement("span", null, label)))));
        const chosen = choices.filter(([id]) => intentSelected(form, id)).map(([, label]) => label);
        return React.createElement(React.Fragment, null,
            React.createElement("div", { className: 'jc-proposal jc-style-' + design, "data-review": !!review },
                React.createElement("div", { className: "jc-proposal-head" },
                    React.createElement("div", { className: "jc-brand-row" },
                        React.createElement(Identity, { data: data }),
                        React.createElement(Close, { onClose: onClose })),
                    React.createElement("h2", { ref: heading, tabIndex: -1 }, review ? 'Confira sua solicitação' : 'Quero uma proposta'),
                    React.createElement(Vehicle, { context: context }),
                    design === 'resumo' && !review && React.createElement("div", { className: "jc-summary" },
                        React.createElement("b", null, "Seu pedido"),
                        React.createElement("span", null, form.store || 'Loja a definir'),
                        chosen.map(v => React.createElement("span", { key: v }, v)))),
                review ? React.createElement("div", { className: "jc-review" },
                    React.createElement("dl", null, [['Nome', review.nome], ['E-mail', review.email], ['Telefone', review.telefone], ['Loja de preferência', review.loja || 'Ainda não definido']].map(([k, v]) => React.createElement("div", { key: k },
                        React.createElement("dt", null, k),
                        React.createElement("dd", null, v)))),
                    React.createElement("div", { className: "jc-final-message" },
                        React.createElement("h3", null,
                            React.createElement("span", { className: "jc-review-copy-wide" }, "Mensagem para o CRM"),
                            React.createElement("span", { className: "jc-review-copy-mobile", hidden: true }, "Sua mensagem para a loja")),
                        React.createElement("p", null, review.mensagem || 'Nenhuma mensagem adicionada.')),
                    React.createElement("button", { type: "button", className: "jc-primary", onClick: () => { setReview(null); setStep(1); } }, "Editar dados")) : React.createElement("form", { noValidate: true, onSubmit: submit, className: "jc-form" },
                    twoSteps && React.createElement("p", { className: "jc-step" }, step === 1 ? '1 de 2 · Seus dados' : '2 de 2 · Sua negociação'),
                    design === 'escolhas' && intent,
                    design === 'mensagem' && messageField,
                    (!twoSteps || step === 1) && details,
                    (!twoSteps || step === 2) && React.createElement(React.Fragment, null,
                        design !== 'mensagem' && messageField,
                        design !== 'escolhas' && intent),
                    React.createElement("div", { className: "jc-submit-row" },
                        twoSteps && step === 2 && React.createElement("button", { type: "button", className: "jc-back", onClick: () => setStep(1) }, "Voltar"),
                        React.createElement("button", { className: "jc-primary", type: "submit" }, twoSteps && step === 1 ? 'Continuar' : 'Revisar solicitação')))),
            notice && React.createElement(ValidationToast, { key: notice.sequence, notice: notice, id: noticeId }));
    }
    function Proposal(props) {
        const [closing, setClosing] = useState(false);
        const timer = useRef(null);
        useEffect(() => () => clearTimeout(timer.current), []);
        function dismiss() {
            if (timer.current !== null)
                return;
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
                props.onClose();
                return;
            }
            setClosing(true);
            timer.current = setTimeout(props.onClose, 200);
        }
        return React.createElement(Dialog, { quiet: true, closing: closing, label: "Quero uma proposta", onClose: dismiss, className: 'jc-proposal-box jc-box-' + (props.design || 'essencial') },
            React.createElement(ProposalBody, { ...props, onClose: dismiss }));
    }
    function Gallery({ data, context }) {
        const [current, setCurrent] = useState(null);
        const grid = useRef(null);
        React.useLayoutEffect(() => {
            const thumbs = Array.from(grid.current.querySelectorAll('.jc-thumb'));
            function fit() {
                for (const thumb of thumbs) {
                    const card = thumb.firstElementChild;
                    const scale = Math.min(thumb.clientWidth * .91 / card.offsetWidth, thumb.clientHeight * .91 / card.offsetHeight);
                    card.style.setProperty('--mini-scale', scale);
                }
            }
            fit();
            const resize = new ResizeObserver(fit);
            for (const thumb of thumbs) {
                resize.observe(thumb);
                resize.observe(thumb.firstElementChild);
            }
            return () => resize.disconnect();
        }, []);
        return React.createElement("main", { id: "conteudo", className: "jc-gallery" },
            React.createElement("header", null,
                React.createElement(Identity, { data: data }),
                React.createElement("h1", null, "Janelas de contato"),
                React.createElement("a", { href: "?previa=dezembro&layout=amplo&mapa=isometrico#ofertas" }, "Voltar \u00E0s ofertas")),
            React.createElement("div", { className: "jc-gallery-grid", ref: grid }, designs.map(([id, label], i) => React.createElement("section", { key: id },
                React.createElement("div", { className: "jc-thumb", "aria-hidden": "true", ref: node => { if (node)
                        node.inert = true; } },
                    React.createElement("div", { className: 'jc-mini jc-box-' + id },
                        React.createElement(ProposalBody, { data: data, context: context, design: id, mini: true }))),
                React.createElement("button", { type: "button", "aria-haspopup": "dialog", onClick: () => setCurrent(id) },
                    React.createElement("small", null, String(i + 1).padStart(2, '0')),
                    React.createElement("strong", null, label),
                    React.createElement(Icon, { name: "next" }))))),
            current && React.createElement(Proposal, { data: data, context: context, design: current, onClose: () => setCurrent(null) }));
    }
    window.JorlanContato = { WhatsApp, Proposal, Gallery };
})();
