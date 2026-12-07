"use strict";
/* global React, ReactDOM */
(() => {
    const { useEffect, useRef, useState } = React;
    const data = JSON.parse(document.getElementById('jorlan-veiculos-data').textContent);
    const model = data.model;
    const region = data.city ? ' · ' + data.city : '';
    const storeTitle = data.shortCity ? 'Lojas em ' + data.shortCity : 'Lojas';
    const moneyLabel = 'Ver ofertas de ' + data.month.toLocaleLowerCase('pt-BR');
    const originalSections = [
        ['quem-ja-comprou', 'Quem já comprou'], ['design-e-cores', 'Design e cores'],
        ['diferenciais', 'Diferenciais'], ['lojas', storeTitle], ['ofertas', 'Ofertas']
    ];
    function Navigation({ hasComparison }) {
        const branded = data.widePreview && data.previewHero;
        const sections = React.useMemo(() => data.widePreview ? [
            ['ofertas', 'Ofertas'],
            ...(hasComparison ? [['comparador', 'Comparar versões']] : []),
            ...(data.reviews.length ? [['quem-ja-comprou', 'Quem já comprou']] : []),
            ...(data.stores.length ? [['lojas', storeTitle]] : [])
        ] : originalSections, [hasComparison]);
        const [open, setOpen] = useState(false);
        const [current, setCurrent] = useState('');
        const toggle = useRef(null);
        const nav = useRef(null);
        const anchorRun = useRef(null);
        useEffect(() => () => anchorRun.current?.(), []);
        function moveToAnchor(event, id) {
          setOpen(false);
          if (!branded || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          anchorRun.current?.();
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const section = document.getElementById(id);
          if (!section) return;
          event.preventDefault();
          const start = window.scrollY;
          const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
          const destination = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, start + section.getBoundingClientRect().top - margin));
          const distance = destination - start;
          const duration = Math.min(1050, Math.max(420, 370 + Math.sqrt(Math.abs(distance)) * 8));
          let frame, closeTimer;
          const mobilePanel=open&&matchMedia('(max-width:600px)').matches?nav.current?.querySelector('#links-secoes'):null;
          function cancel() {
            cancelAnimationFrame(frame);
            clearTimeout(closeTimer);
            mobilePanel?.removeEventListener('transitionend', ended);
            window.removeEventListener('wheel', cancel);
            window.removeEventListener('touchstart', cancel);
            window.removeEventListener('keydown', abortKey);
            window.removeEventListener('popstate', cancel);
            anchorRun.current = null;
          }
          function abortKey(e) {
            if (['Escape','ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)) cancel();
          }
          function finish() {
            cancel();
            if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
            if (!section.hasAttribute('tabindex')) {
              section.setAttribute('tabindex','-1');
              section.addEventListener('blur', () => section.removeAttribute('tabindex'), {once:true});
            }
            section.focus({preventScroll:true});
          }
          if (Math.abs(distance) < 3) { finish(); return; }
          anchorRun.current = cancel;
          window.addEventListener('wheel', cancel, {passive:true});
          window.addEventListener('touchstart', cancel, {passive:true});
          window.addEventListener('keydown', abortKey);
          window.addEventListener('popstate', cancel);
          let presented;
          function begin(){
            if(presented!==undefined)return;
            clearTimeout(closeTimer);
            mobilePanel?.removeEventListener('transitionend', ended);
            presented=performance.now();
            frame=requestAnimationFrame(tick);
          }
          function ended(e){if(e.target===mobilePanel&&e.propertyName==='transform')begin();}
          function tick(now) {
            const t = Math.max(0,Math.min(1, (now - presented) / duration));
            const ease = 1 - (1 - t)**3 * (1 + 3*t);
            window.scrollTo({top:start + distance*ease,behavior:'instant'});
            if (t < 1) frame = requestAnimationFrame(tick);
            else finish();
          }
          if(mobilePanel){
            mobilePanel.addEventListener('transitionend',ended);
            closeTimer=setTimeout(begin,420);
          } else begin();
        }
        useEffect(() => {
            const ids = sections.map(([id]) => id);
            const nodes = Array.from(document.querySelectorAll('#conteudo [id]')).filter(node => ids.includes(node.id));
            function syncCurrent() {
                const offset = nav.current.getBoundingClientRect().bottom + 36;
                let latest = '';
                for (const node of nodes) {
                    if (node.getBoundingClientRect().top <= offset)
                        latest = node.id;
                }
                if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3)
                    latest = nodes[nodes.length - 1]?.id || '';
                setCurrent(latest);
            }
            syncCurrent();
            window.addEventListener('scroll', syncCurrent, { passive: true });
            window.addEventListener('resize', syncCurrent);
            return () => { window.removeEventListener('scroll', syncCurrent); window.removeEventListener('resize', syncCurrent); };
        }, [sections]);
        useEffect(() => {
            if (!open)
                return;
            function closeOutside(event) { if (!nav.current.contains(event.target))
                setOpen(false); }
            function escape(event) { if (event.key === 'Escape') {
                setOpen(false);
                toggle.current?.focus();
            } }
            document.addEventListener('pointerdown', closeOutside);
            document.addEventListener('keydown', escape);
            return () => { document.removeEventListener('pointerdown', closeOutside); document.removeEventListener('keydown', escape); };
        }, [open]);
        function link([id, label], mobileShortcut = false) {
            return React.createElement("a", { key: id, href: '#' + id, className: id === 'ofertas' ? 'j-offer-link' + (mobileShortcut ? ' j-mobile-shortcut' : '') : '', "aria-current": current === id ? 'location' : undefined, onClick: event => moveToAnchor(event, id) }, label);
        }
        const menuToggle = React.createElement("button", { ref: toggle, className: "j-menu-toggle", type: "button", "aria-controls": "links-secoes", "aria-expanded": open, "aria-label": open ? 'Fechar menu' : 'Abrir menu', onClick: () => setOpen(!open) },
            React.createElement("span", null),
            React.createElement("span", null),
            React.createElement("span", null));
        return React.createElement("header", { className: data.widePreview ? 'j-nav j-nav-pill' : 'j-nav', ref: nav },
            React.createElement("nav", { "aria-label": "Se\u00E7\u00F5es da p\u00E1gina" },
                data.widePreview && link(sections[0], true),
                React.createElement("a", { className: "j-logo", href: "#inicio", "aria-label": "Jorlan Chevrolet \u2014 in\u00EDcio", onClick: event => moveToAnchor(event, "inicio") },
                    React.createElement("img", { src: data.base + 'assets/jorlan.png', width: "370", height: "70", alt: "Jorlan Chevrolet" })),
                data.widePreview && menuToggle,
                React.createElement("div", { className: "j-nav-dropdown-window" },
                 React.createElement("div", { id: "links-secoes", className: 'j-links' + (open ? ' is-open' : '') }, data.widePreview ? React.createElement(React.Fragment, null,
                    React.createElement("span", { className: "j-nav-pair" }, sections.filter(([id]) => id === 'ofertas' || id === 'comparador').map(item => link(item))),
                    React.createElement("span", { className: "j-nav-pair" }, sections.filter(([id]) => id === 'quem-ja-comprou' || id === 'lojas').map(item => link(item)))) : sections.slice(0, -1).map(link))),
                !data.widePreview && React.createElement(React.Fragment, null,
                    link(sections[sections.length - 1]),
                    menuToggle)));
    }
    function useCarEntrance(container, image, firstImage) {
        useEffect(() => {
            const stage = container.current;
            if (!stage)
                return;
            const quiet = window.matchMedia('(prefers-reduced-motion: reduce)');
            if (quiet.matches || !firstImage || window.scrollY > innerHeight / 2 || (location.hash && location.hash !== '#inicio')) {
                stage.dataset.entrada = 'estatica';
                return;
            }
            let cancelled = false, frame = 0, mixer, startTimer = 0, playback;
            const distance = Math.max(300, innerWidth - stage.getBoundingClientRect().left + 30);
            stage.style.transform = 'translate3d(' + distance + 'px,0,0)';
            function finish() {
                cancelAnimationFrame(frame);
                clearTimeout(startTimer);
                stage.style.transform = '';
                stage.style.willChange = '';
            }
            function reduced(event) {
                if (event.matches) {
                    cancelled = true;
                    playback?.cancel();
                    finish();
                    stage.dataset.entrada = 'estatica';
                }
            }
            quiet.addEventListener('change', reduced);
            function fallback() {
                if (cancelled || stage.dataset.entrada === 'three')
                    return;
                cancelled = true;
                finish();
                stage.dataset.entrada = 'css';
                playback = stage.animate?.([{ transform: 'translate3d(' + distance + 'px,0,0)' }, { transform: 'translate3d(0,0,0)' }], { duration: 730, easing: 'cubic-bezier(.16,1,.32,1)' });
            }
            startTimer = setTimeout(fallback, 1400);
            const decoded = image.current?.decode?.().catch(() => { }) || Promise.resolve();
            Promise.all([import(data.base + 'vendor/three.core.min.js'), decoded]).then(([T]) => {
                if (cancelled)
                    return;
                clearTimeout(startTimer);
                const actor = new T.Object3D();
                const duration = 1.04;
                const times = [0, .10, .20, .30, .40, .50, .60, .70, .80, .90, 1].map(t => t * duration);
                const values = times.map(t => distance * (1 - t / duration) ** 3);
                const track = new T.NumberKeyframeTrack('.position[x]', times, values, T.InterpolateSmooth);
                const clip = new T.AnimationClip('entrada', duration, [track]);
                mixer = new T.AnimationMixer(actor);
                const action = mixer.clipAction(clip);
                action.setLoop(T.LoopOnce, 1);
                action.clampWhenFinished = true;
                action.play();
                stage.dataset.entrada = 'three';
                stage.style.willChange = 'transform';
                const start = performance.now();
                let previous = 0;
                function paint(now) {
                    if (cancelled)
                        return;
                    const t = Math.min((now - start) / 1000, duration);
                    mixer.update(Math.max(0, t - previous));
                    previous = t;
                    stage.style.transform = 'translate3d(' + actor.position.x + 'px,0,0)';
                    if (t < duration)
                        frame = requestAnimationFrame(paint);
                    else {
                        finish();
                        stage.dataset.entrada = 'concluida-three';
                        mixer.stopAllAction();
                        mixer.uncacheRoot(actor);
                    }
                }
                frame = requestAnimationFrame(paint);
            }).catch(fallback);
            return () => { cancelled = true; quiet.removeEventListener('change', reduced); playback?.cancel(); mixer?.stopAllAction(); finish(); };
        }, [container, image, firstImage]);
    }
    function Palette({ colors, selected, pending, select, playback }) {
        if (!colors[selected])
            return null;
        return React.createElement("fieldset", { className: "j-palette", id: "cores", "aria-busy": pending },
            React.createElement("legend", { className: "j-sr" },
                "Escolha a cor do ",
                model),
            React.createElement("span", { className: "j-color-label" },
                React.createElement("small", null, "Cor do ve\u00EDculo"),
                React.createElement("b", { "aria-live": playback?.playing ? 'off' : 'polite' }, colors[selected].name)),
            React.createElement("div", { className: "j-swatches" }, colors.map((color, index) => React.createElement("label", { className: "j-swatch", key: color.image, style: { '--paint': color.hex } },
                React.createElement("input", { type: "radio", name: "cor-veiculo", value: color.name, "aria-label": color.name, checked: index === selected, onChange: () => select(index) }),
                React.createElement("span", { "aria-hidden": "true" },
                    React.createElement("i", null))))),
            playback && React.createElement("button", { type: "button", className: "j-playback", "aria-label": playback.playing ? 'Pausar troca de cores' : 'Retomar troca de cores', title: playback.playing ? 'Pausar troca de cores' : 'Retomar troca de cores', onClick: playback.toggle },
                React.createElement("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": "true" }, playback.playing ? React.createElement("path", { d: "M4 3h3v10H4zm5 0h3v10H9z" }) : React.createElement("path", { d: "m5 2 9 6-9 6z" }))));
    }
    function OnixVehicle({onColor,onLead}) {
        const [selected, setSelected] = useState(0);
        const [parked, setParked] = useState(0);
        useEffect(()=>onColor(data.colors[parked]?.name),[parked,onColor]);
        const [error, setError] = useState('');
        const host = useRef(null), motion = useRef(null), desired = useRef(0), visible = useRef(false);
        const [playing, setPlaying] = useState(() => data.previewHero && !matchMedia('(prefers-reduced-motion: reduce)').matches);
        const [inView, setInView] = useState(false);
        useEffect(() => {
            function visibility(value) {
                visible.current = value;
                setInView(value);
                motion.current?.setVisible?.(value);
            }
            const observer = new IntersectionObserver(([entry]) => visibility(entry.intersectionRatio >= 0.12), { threshold: 0.12 });
            observer.observe(host.current.parentElement);
            const media = matchMedia('(prefers-reduced-motion: reduce)');
            const update = () => setPlaying(data.previewHero && !media.matches);
            media.addEventListener('change', update);
            return () => { observer.disconnect(); media.removeEventListener('change', update); };
        }, []);
        useEffect(() => {
            if (!playing || !inView || data.colors.length < 2)
                return;
            let timer;
            function schedule() {
                clearTimeout(timer);
                if (document.hidden)
                    return;
                timer = setTimeout(() => {
                    if (visible.current && !document.hidden)
                        select((desired.current + 1) % data.colors.length);
                }, matchMedia('(max-width:600px)').matches ? 4000 : 10000);
            }
            schedule();
            document.addEventListener('visibilitychange', schedule);
            return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', schedule); };
        }, [playing, inView, selected]);
        useEffect(() => {
            let mounted = true;
            function failed(index) {
                setPlaying(false);
                setError('A imagem desta cor não carregou. Tente novamente.');
                desired.current = index;
                setSelected(index);
            }
            import(data.base + 'movimento-onix.js?v=' + data.motionVersion).then(({ createOnixMotion }) => {
                if (!mounted)
                    return;
                motion.current = createOnixMotion(host.current, data, setParked, failed,(index,leaving)=>{if(mounted)onLead(data.colors[index]?.name,leaving);});
                motion.current.select(desired.current);
                motion.current.setVisible(visible.current);
            }).catch(() => {
                if (!mounted)
                    return;
                motion.current = { select: async (index) => {
                        const img = new Image();
                        img.src = data.colors[index].image;
                        try {
                            await img.decode();
                            if (mounted && desired.current === index)
                                setParked(index);
                        }
                        catch {
                            if (mounted && desired.current === index)
                                failed(0);
                        }
                    } };
                motion.current.select(desired.current);
            });
            return () => { mounted = false; motion.current?.dispose?.(); };
        }, []);
        function select(index) {
            desired.current = index;
            setSelected(index);
            setError('');
            motion.current?.select(index);
        }
        return React.createElement("div", { className: "j-vehicle j-onix-vehicle" },
            React.createElement("div", { className: "j-car-space", role: "img", "aria-label": model + ' · ' + data.colors[parked].name },
                React.createElement("img", { className: "j-car j-onix-poster", src: data.colors[parked].image, width: "1942", height: "809", alt: "", decoding: "async" }),
                React.createElement("div", { className: "j-motion-track", ref: host, "aria-hidden": "true" })),
            React.createElement(Palette, { colors: data.colors, selected: selected, pending: selected !== parked, select: select, playback: data.previewHero && { playing, toggle: () => setPlaying(value => !value) } }),
            error && React.createElement("p", { role: "status" }, error));
    }
    function Vehicle({onColor}) {
        const colors = data.colors;
        const [selected, setSelected] = useState(0);
        const [pending, setPending] = useState(false);
        const [error, setError] = useState('');
        const lastRequest = useRef(0), stage = useRef(null), picture = useRef(null);
        const active = colors[selected];
        useEffect(()=>onColor(active?.name),[active,onColor]);
        const first = colors[0]?.image || data.front;
        useCarEntrance(stage, picture, first);
        useEffect(() => {
            let stopped = false;
            const timer = setTimeout(() => { if (!stopped)
                colors.slice(1).forEach(c => { const img = new Image(); img.src = c.image; }); }, 1500);
            return () => { stopped = true; clearTimeout(timer); lastRequest.current++; };
        }, [colors]);
        async function select(index) {
            const request = ++lastRequest.current;
            setError('');
            setPending(true);
            const next = new Image();
            next.src = colors[index].image;
            try {
                await next.decode();
                if (request === lastRequest.current)
                    setSelected(index);
            }
            catch {
                if (request === lastRequest.current)
                    setError('A imagem desta cor não carregou. Tente novamente.');
            }
            finally {
                if (request === lastRequest.current)
                    setPending(false);
            }
        }
        return React.createElement("div", { className: "j-vehicle" },
            React.createElement("div", { className: "j-car-space" },
                React.createElement("div", { className: "j-car-stage", ref: stage }, first && React.createElement("img", { ref: picture, className: "j-car", src: active?.image || first, width: "1942", height: "809", alt: model + (active ? ' · ' + active.name : ''), fetchPriority: "high", decoding: "async" }))),
            React.createElement(Palette, { colors: colors, selected: selected, pending: pending, select: select }),
            error && React.createElement("p", { role: "status" }, error));
    }
    const { WhatsApp, Proposal, Gallery: ContactGallery } = window.JorlanContato;
    function contactContext(offer, message, store) {
        const name = offer?.name || model;
        const value = offer?.price ? offer.price + (offer.priceUnit || '') : '';
        const price = [offer?.priceLabel, value].filter(Boolean).join(' ');
        const image = offer && data.onixMotion ? comparisonPhoto(offer) : offer?.image || data.colors[0]?.image || data.front;
        const offerText = offer?.expired ? 'Vi o ' + name : offer?.priceLabel || offer?.priceUnit ? 'Vi a oferta do ' + name + ' (' + price + ')'
            : 'Vi o ' + name + (value ? ' por ' + value : '');
        const greeting = store ? 'Olá! Quero conhecer o ' + model + ' na unidade ' + store + '.'
            : offer ? 'Olá! ' + offerText + ' e queria saber mais sobre essa oferta.'
                : 'Olá! Quero saber mais sobre as ofertas do ' + model + ' na Jorlan ' + data.shortCity + '.';
        return { name, image, price, store, id: offer?.slug || offer?.id, phone: data.phone, message: message || greeting };
    }
    function ContactButton({ onOpen, label = 'Consultar pelo WhatsApp', message, offer }) {
        if (!data.phone)
            return null;
        const context = contactContext(offer, message);
        const content = React.createElement(React.Fragment, null,
            React.createElement("img", { src: data.base + 'assets/whatsapp.png', alt: "", width: "22", height: "22" }),
            label);
        return React.createElement("button", { type: "button", className: "j-button j-green", "aria-haspopup": "dialog", onClick: () => onOpen(context) }, content);
    }
    function FloatingContact({ onOpen }) {
        return React.createElement("button", { type: "button", className: "j-floating-contact", "aria-label": "Falar pelo WhatsApp com a Jorlan", "aria-haspopup": "dialog", onClick: () => onOpen(contactContext()) },
            React.createElement("span", { className: "j-floating-portrait", "aria-hidden": "true" },
                React.createElement("img", { src: data.base + 'assets/atendente-jorlan.webp', alt: "", width: "54", height: "54" })),
            React.createElement("span", { className: "j-floating-label" },
                React.createElement("small", null, "Atendimento Jorlan"),
                React.createElement("strong", null, "Falar pelo WhatsApp")),
            React.createElement("span", { className: "j-floating-channel", "aria-hidden": "true" }));
    }
    const deadlineFormat = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' });
    // Cenário de direção de arte, disponível apenas pela URL da prévia local.
    const demoDeadline = Date.parse('2027-01-01T00:00:00-03:00');
    function Countdown({ deadline, now, commonDeadline, simulated }) {
        const total = Math.max(0, Math.ceil((deadline - now) / 1000));
        const values = [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60];
        const labels = ['dias', 'horas', 'minutos', 'segundos'];
        return React.createElement("div", { className: "j-countdown" },
            React.createElement("p", null,
                simulated ? 'Simulação até ' : commonDeadline ? 'Condições até ' : 'Próxima oferta vence em ',
                React.createElement("strong", null, deadlineFormat.format(deadline - 1))),
            React.createElement("div", { className: "j-countdown-clock", role: "timer", "aria-live": "off" }, values.map((value, index) => React.createElement("div", { className: 'j-countdown-unit' + (index === 0 ? ' j-race-days' : ''), key: labels[index] },
                React.createElement("b", null, String(value).padStart(2, '0')),
                React.createElement("small", null, value === 1 ? ['dia', 'hora', 'minuto', 'segundo'][index] : labels[index])))));
    }

    function HeroOfferLead({original,color,offers,now,leaving}) {
      const entries=data.heroColorCopy;
      const rule=entries?.[color] || entries?.[data.colors[0]?.name];
      const eligible=!rule?.offer || offers.some(o=>o.slug===rule.offer && !o.expired && o.endsAt>now && o.analysis?.cashCents===rule.cashCents);
      const next=eligible ? rule?.message : rule?.fallback;
      if(!entries || !next) return original;
        const h=React.createElement;
      const desktopLines={
        'À vista ou em parcelas':['À vista','ou em parcelas'],
        'Onix turbo automático':['Onix turbo','automático'],
        'Seu usado pode virar entrada':['Seu usado','pode virar entrada'],
        'Quer pagar à vista?':['Quer pagar','à vista?'],
      };
      function frame(message,props) {
        const title=message[1],note=message[2];
        const cashLine=Boolean(message[3] && /^À vista no /i.test(note));
        const lines=cashLine?['À vista',title]:desktopLines[title];
        return h('span',{...props,className:'j-hero-promo-frame '+(props.className||'')},
          message[0] && h('span',{className:'j-hero-promo-kicker'},message[0]),
          h('strong',{className:'j-hero-promo-main'+(message[3]?' j-hero-promo-price':'')},
            title==='Encontre o seu Onix Hatch'
              ? h(React.Fragment,null,'Encontre o seu',h('br'),h('span',{className:'j-hero-opening-model'},'Onix Hatch'))
              : lines ? h(React.Fragment,null,
                  h('span',{className:'j-hero-copy-original'},title),
                  h('span',{className:'j-hero-copy-two-lines'},h('span',null,lines[0]),' ',h('span',null,lines[1])))
                : title),
          h('span',{className:'j-hero-promo-note'},cashLine
             ? h(React.Fragment,null,h('span',{className:'j-hero-copy-original'},note),
                h('span',{className:'j-hero-copy-two-lines'},note.replace(/^À vista no /i,'No ')))
             : note));
      }
      return h('span',{className:'j-hero-promo-stack'},
        ...Object.entries(entries).flatMap(([name,item])=>[item.message,item.fallback].filter(Boolean).map((value,i)=>
          frame(value,{key:name+i,className:'j-hero-promo-sizer','aria-hidden':true}))),
        frame(next,{className:'j-hero-promo-visible','data-fading':leaving}));
    }

    function LocalOfferIntro({ onContact,color,leaving }) {
        const [now, setNow] = useState(Date.now);
        const inventory = data.widePreview ? data.sampleOffers : data.offers;
        const lastDeadline = Math.max(data.previewDecember && !data.widePreview ? demoDeadline : 0, ...inventory.map(offer => offer.endsAt));
        const hasTime = now < lastDeadline;
        useEffect(() => {
            if (!hasTime)
                return;
            const update = () => setNow(Date.now());
            const timer = setInterval(update, 1000);
            document.addEventListener('visibilitychange', update);
            return () => { clearInterval(timer); document.removeEventListener('visibilitychange', update); };
        }, [hasTime]);
        const deadlines = inventory.map(offer => offer.endsAt).filter(end => end > now);
        const example = data.previewDecember && !data.widePreview && !data.offers.length && now < demoDeadline;
        const count = example || data.widePreview ? data.sampleOffers.length : deadlines.length;
        const deadline = example ? demoDeadline : Math.min(...deadlines);
        const offersLabel = count === 1 ? 'Ver a oferta' : 'Ver as ' + count + ' ofertas';
        function heroLabel(full, short) {
            return data.widePreview ? React.createElement(React.Fragment, null,
                React.createElement("span", { className: "j-hero-label-full" }, full),
                React.createElement("span", { className: "j-hero-label-short" }, short)) : full;
        }
        const month = example ? 'dezembro' : data.month.toLocaleLowerCase('pt-BR');
        const intro = example && !data.widePreview ? 'Nesta prévia, compare ' : 'Em ' + month + ', você tem ';
        const lead = data.widePreview && inventory.find(offer => offer.analysis?.campaign)?.analysis.campaign;
        return React.createElement(React.Fragment, null,
            React.createElement("p", { className: "j-hero-descricao" }, React.createElement(HeroOfferLead,{color,leaving,offers:inventory,now,original: lead || (count
                ? React.createElement(React.Fragment, null,
                    intro,
                    React.createElement("strong", null, count === 1 ? 'uma oferta' : count + ' ofertas'),
                    " de ",
                    React.createElement("span", { className: "j-model-name" }, model),
                    " em ",
                    data.shortCity,
                    ".",
                    count > 1 && React.createElement(React.Fragment, null,
                        " ",
                        React.createElement("span", { className: "j-offer-question" }, "Qual combina com voc\u00EA?")))
                : 'Pelo WhatsApp, nossa equipe te passa o preço da versão que você quer.')})),
            React.createElement("div", { className: "j-actions" },
                React.createElement(ContactButton, { onOpen: onContact, label: heroLabel('Consultar pelo WhatsApp', 'Falar no WhatsApp') }),
                React.createElement("a", { className: "j-button j-blue", href: "#ofertas" }, heroLabel(count ? offersLabel : moneyLabel, count === 1 ? 'Ver oferta' : count ? 'Ver ' + count + ' ofertas' : 'Ver ofertas'))),
            !!count && Number.isFinite(deadline) && React.createElement(Countdown, { deadline: deadline, now: now, simulated: example, commonDeadline: example || (count === deadlines.length && deadlines.every(end => end === deadline)) }));
    }
    function Hero({ onContact }) {
        const hero=useRef(null);
        React.useLayoutEffect(()=>{
          if(!data.heroColorCopy) return;
          const node=hero.current, car=node.querySelector('.j-onix-vehicle'), buttons=node.querySelector('.j-actions');
          if(!car || !buttons) return;
          const mobile=matchMedia('(max-width:600px)');
          const ctx=document.createElement('canvas').getContext('2d');
          let ready=true;
          const position=()=>{
            if(!ready)return;
            if(!mobile.matches) {car.style.removeProperty('--onix-cta-offset');return;}
            const style=getComputedStyle(car,'::after');
            let inkInset=0;
            if(ctx) {
              ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
              const m=ctx.measureText('ONIX');
              if(Number.isFinite(m.fontBoundingBoxAscent)) {
                inkInset=(parseFloat(style.lineHeight)-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2
                  +m.fontBoundingBoxAscent-m.actualBoundingBoxAscent;
              }
            }
            const offset=buttons.getBoundingClientRect().bottom+25-car.getBoundingClientRect().top-inkInset;
            car.style.setProperty('--onix-cta-offset',offset+'px');
          };
          const observer=new ResizeObserver(position);
          [node,car,buttons].forEach(e=>observer.observe(e));
          mobile.addEventListener('change',position);
          window.addEventListener('resize',position);
          position();
          document.fonts?.ready.then(position);
          return ()=>{ready=false;observer.disconnect();mobile.removeEventListener('change',position);window.removeEventListener('resize',position);};
        },[]);
        const [color,setHeroColor]=useState(data.colors[0]?.name);
        const [leaving,setLeadLeaving]=useState(false);
        const updateLead=React.useCallback((next,going)=>{if(!going)setHeroColor(next);setLeadLeaving(going);},[]);
        return React.createElement("section", { ref:hero,className: "j-hero","data-lead-leaving":leaving, id: "inicio", "aria-labelledby": "pergunta" },
            React.createElement("div", { className: "j-word", "aria-hidden": "true" }, data.word),
            React.createElement("div", { className: "j-reading-mask", "aria-hidden": "true" }),
            React.createElement("div", { className: "j-diagonal", "aria-hidden": "true" }),
            React.createElement("div", { className: "j-scene" },
                React.createElement("div", { className: data.previewHero ? "j-copy j-local-intro" : "j-copy" },
                    React.createElement("p", { className: "j-kicker" },
                        "Jorlan Chevrolet",
                        region),
                    data.heroColorCopy ? React.createElement("h1",{id:"pergunta",className:"j-sr"},model) : React.createElement("h1", { id: "pergunta" },
                        "Quanto fica o ",
                        data.widePreview && 'meu ',
                        React.createElement("strong", null,
                            !data.widePreview && 'meu ',
                            model,
                            "?")),
                    data.previewHero ? React.createElement(LocalOfferIntro, { onContact: onContact,color,leaving }) : React.createElement(React.Fragment, null,
                        data.onixMotion && React.createElement("p", { className: "j-hero-descricao" },
                            "Pelo WhatsApp, nossa equipe te passa o pre\u00E7o da vers\u00E3o que voc\u00EA quer.",
                            data.offers.length > 0 && ' Prefere comparar primeiro? Veja as ofertas de ' + data.month.toLocaleLowerCase('pt-BR') + '.'),
                        React.createElement("div", { className: "j-actions" },
                            React.createElement(ContactButton, { onOpen: onContact }),
                            React.createElement("a", { className: "j-button j-blue", href: "#ofertas" }, moneyLabel)))),
                data.onixMotion ? React.createElement(OnixVehicle, {onColor:setHeroColor,onLead:updateLead}) : React.createElement(Vehicle, {onColor:setHeroColor})));
    }
    const offerArt = data.base + 'assets/ofertas/';
    const benefitArt = {
        'TAXA 0%': ['Taxa 0%', 'taxa-zero'],
        'TAXA 0% em 36x': ['Taxa 0% em 36x', 'taxa-zero'],
        'Turbo': ['Turbo', 'motor-turbo'],
        'Automático': ['Automático', 'cambio-automatico'],
        'Flex': ['Flex', 'combustivel-flex'],
        '6 airbags': ['6 airbags', 'airbags'],
        'Chave presencial': ['Chave presencial', 'chave-presencial'],
        '5 anos garantia': ['5 anos de garantia', 'garantia'],
        'Roda de Liga': ['Rodas de liga leve', 'rodas-de-liga-leve'],
        '5 anos de garantia': ['5 anos de garantia', 'garantia']
    };
    function Benefit({ value }) {
        const [label, icon] = benefitArt[value] || [value];
        return React.createElement(React.Fragment, null,
            icon && React.createElement("img", { src: offerArt + icon + '.png', alt: "", width: "28", height: "28" }),
            React.createElement("span", null, label));
    }
    function BenefitStrip({ items, reserve = false }) {
        const rotating = items.slice(1);
        const slot = useRef(null);
        const first = Math.max(0, rotating.indexOf('5 anos de garantia'));
        const [slide, setSlide] = useState({ start: first });
        function next() {
            const opacity = Array.from(slot.current.children, el => Number(getComputedStyle(el).opacity));
            const shown = opacity.indexOf(Math.max(...opacity));
            setSlide({ start: (shown + 1) % rotating.length });
        }
        useEffect(() => {
            if (rotating.length < 2)
                return;
            const quiet = matchMedia('(prefers-reduced-motion: reduce)');
            const period = 5600;
            const fade = 680;
            const cycle = period * rotating.length;
            let tracks = [];
            function play() {
                tracks.forEach(track => track.cancel());
                if (quiet.matches)
                    return;
                // O ícone e o texto viajam no mesmo elemento, em um único relógio.
                tracks = Array.from(slot.current.children, (el, i) => {
                    const phase = (slide.start - i + rotating.length) % rotating.length;
                    return el.animate([
                        { opacity: 0, transform: 'translateY(32%)', offset: 0, easing: 'ease-in-out' },
                        { opacity: 1, transform: 'none', offset: fade / cycle },
                        { opacity: 1, transform: 'none', offset: period / cycle, easing: 'ease-in-out' },
                        { opacity: 0, transform: 'translateY(-32%)', offset: (period + fade) / cycle },
                        { opacity: 0, transform: 'translateY(-32%)', offset: 1 }
                    ], { duration: cycle, delay: -phase * period - fade, iterations: Infinity });
                });
            }
            play();
            const group = slot.current.closest('.j-offer-sample');
            const reveal = () => setSlide({ start: first });
            group?.addEventListener('offer-benefits-visible', reveal);
            quiet.addEventListener('change', play);
            return () => { group?.removeEventListener('offer-benefits-visible', reveal); quiet.removeEventListener('change', play); tracks.forEach(track => track.cancel()); };
        }, [rotating.length, slide, first]);
        if (!items.length)
            return reserve && data.widePreview ? React.createElement("div", { className: "j-benefit-strip", style: {visibility:"hidden"}, "aria-hidden": "true" }) : null;
        return React.createElement("div", { className: "j-benefit-strip" },
            React.createElement("span", { className: "j-benefit-fixed" },
                React.createElement(Benefit, { value: items[0] })),
            rotating.length === 1 && React.createElement("span", { className: "j-benefit-fixed" },
                React.createElement(Benefit, { value: rotating[0] })),
            rotating.length > 1 && React.createElement("button", { ref: slot, type: "button", className: "j-benefit-slot", onClick: next, title: "Ver o pr\u00F3ximo benef\u00EDcio", "aria-label": 'Ver próximo benefício. ' + rotating.map(x => benefitArt[x]?.[0] || x).join(' e ') }, rotating.map((item, i) => React.createElement("span", { "aria-hidden": "true", "data-state": i === slide.start ? 'current' : 'hidden', key: item },
                React.createElement(Benefit, { value: item })))));
    }
    function OfferEntrance({ children, replayable = false, animate = true }) {
        const group = useRef(null);
        const [run, setRun] = useState(0);
        const [desktop,setDesktop]=useState(()=>matchMedia('(min-width:900px)').matches);
        useEffect(()=>{
          const media=matchMedia('(min-width:900px)');
          const update=()=>setDesktop(media.matches);
          media.addEventListener('change',update);
          return ()=>media.removeEventListener('change',update);
        },[]);
        React.useLayoutEffect(() => {
            const node = group.current;
            const quiet = matchMedia('(prefers-reduced-motion: reduce)');
            if (!animate || quiet.matches || (desktop && data.widePreview))
                return;
            const cards = Array.from(node.querySelectorAll('.j-offer-sample'));
            const requests = new Map();
            const visible = new Set();
            for (const card of cards)
                card.dataset.intro = 'waiting';
            function stop(card) {
                requests.get(card)?.abort();
                requests.delete(card);
                delete card.dataset.intro;
            }
            function launch() {
                if (document.hidden || quiet.matches)
                    return;
                const batch = Array.from(visible).filter(card => card.dataset.intro === 'waiting' && !requests.has(card));
                if (!batch.length)
                    return;
                const items = batch.map(card => {
                    const request = new AbortController();
                    requests.set(card, request);
                    return { card, request };
                });
                const timeout = setTimeout(() => items.forEach(({ card, request }) => {
                    if (requests.get(card) === request)
                        stop(card);
                }), 3500);
                import(data.base + 'entrada-ofertas-inteiras.js?v=' + data.offerMotionVersion).then(async (module) => {
                    // A mesma fileira larga junta, depois de carregar apenas os carros visíveis.
                    const cars = await Promise.allSettled(items.map(({ card }) => module.prepareOfferVehicle(card)));
                    items.forEach(({ card, request }, i) => {
                        if (request.signal.aborted)
                            return;
                        if (cars[i].status === 'fulfilled')
                            module.playOfferEntrance(card, request.signal, cars[i].value);
                        else
                            stop(card);
                    });
                }).catch(() => items.forEach(({ card, request }) => { if (!request.signal.aborted)
                    stop(card); }))
                    .finally(() => clearTimeout(timeout));
            }
            function leave(card) {
                if (card.dataset.intro === 'playing')
                    stop(card);
                else {
                    requests.get(card)?.abort();
                    requests.delete(card);
                }
            }
            const observer = new IntersectionObserver(entries => {
                for (const entry of entries) {
                    const card = entry.target.closest('.j-offer-sample');
                    if (entry.intersectionRatio >= 0.12)
                        visible.add(card);
                    else {
                        visible.delete(card);
                        leave(card);
                    }
                }
                launch();
            }, { threshold: 0.12 });
            for (const card of cards)
                observer.observe(card.querySelector('.j-offer-car'));
            function pageVisibility() { if (document.hidden)
                visible.forEach(leave);
            else
                launch(); }
            function finish() { observer.disconnect(); cards.forEach(stop); }
            quiet.addEventListener('change', finish);
            document.addEventListener('visibilitychange', pageVisibility);
            return () => { quiet.removeEventListener('change', finish); document.removeEventListener('visibilitychange', pageVisibility); finish(); };
        }, [run, animate, desktop]);
        return React.createElement("div", { className: "j-offer-preview-group" },
            React.createElement("div", { ref: group, className: "j-offer-entrance" }, children),
            replayable && React.createElement("button", { type: "button", className: "j-offer-replay", onClick: () => setRun(n => n + 1) }, "Rever entrada"));
    }
    // Perfis ilustrativos da prévia. A condição comercial vem do cadastro.
    const cardColors = {
        'onix-hatch-2027-3': 'branco-summit', 'onix-activ-2027': 'prata-shark',
        'onix-premier-2027': 'preto-ouro-negro', 'onix-turbo-at-flex-2027': 'vermelho-scarlet',
        'onix-turbo-at-eco-2027': 'branco-summit'
    };
    // Catálogo histórico do campo de destaque. A interface exibe somente o texto cadastrado para a oferta.
    const ipvaCouponLabel = 'IPVA 2026 e 2027 Grátis + Taxa 0% em 24x';
    const fiveYearWarranty = { title: '5 anos', detail: 'de garantia total' };
    const ipvaFree = { eyebrow: 'IPVA', title: 'Grátis', detail: '2026 e 2027' };
    const usedCarBonus = { eyebrow: 'Super', title: 'Bônus', detail: 'no seu usado' };
    const options = ['Sensor de ré', 'Roda de liga'];
    const offerBadgeCatalog = {
        'Aqui dá negócio': { icon: 'campanha', main: { eyebrow: 'Aqui dá', title: 'negócio' } },
        '5 anos de garantia': { icon: 'garantia', main: { title: '5 anos', detail: 'de garantia' } },
        '5 anos de garantia total': { icon: 'garantia', main: fiveYearWarranty },
        '5 cortesias': { icon: 'presente', main: { title: '5', detail: 'cortesias' } },
        'bônus exclusivo': { icon: 'bonus', main: { eyebrow: 'Bônus', title: 'Exclusivo' } },
        'Bônus no seu usado + 5 anos de garantia total': {
            main: { title: 'Bônus', detail: 'no seu usado' }, stub: fiveYearWarranty
        },
        'emplacamento grátis': { icon: 'documento', main: { eyebrow: 'Emplacamento', title: 'Grátis' } },
        'Emplacamento grátis + 5 anos de garantia total': {
            main: { eyebrow: 'Emplacamento', title: 'Grátis' }, stub: fiveYearWarranty
        },
        'Entrada reduzida': { icon: 'financiamento', main: { eyebrow: 'Entrada', title: 'Reduzida' } },
        [ipvaCouponLabel]: { main: ipvaFree, stub: { eyebrow: 'Taxa', title: '0%', detail: 'em 24x' } },
        'Jorlan sem Fronteiras | IPVA 2026 e 2027 Grátis': {
            main: { eyebrow: 'Jorlan sem', title: 'Fronteiras' }, stub: ipvaFree
        },
        'Oferta do Mês!': { icon: 'campanha', main: { eyebrow: 'Oferta', title: 'do Mês!' } },
        'OFERTA ESPECIAL': { icon: 'campanha', main: { eyebrow: 'Oferta', title: 'Especial' } },
        'Oferta imperdível!': { icon: 'campanha', main: { eyebrow: 'Oferta', title: 'Imperdível!' } },
        'Oferta única!': { icon: 'campanha', main: { eyebrow: 'Oferta', title: 'Única!' } },
        'Opcionais Sensor de Ré | Roda de Liga | 5 Anos de Garantia': {
            main: { eyebrow: 'Opcionais', items: options }, stub: { title: '5 anos', detail: 'de garantia' }
        },
        'Opcionais Sensor de Ré | Roda de Liga | 5 Anos de Garantia | E mais Banco de Couro Grátis': {
            main: { eyebrow: 'Opcionais', items: [...options, '5 anos de garantia'] },
            stub: { eyebrow: 'Banco de couro', title: 'Grátis' }
        },
        'Super bônus no seu usado!': { icon: 'bonus', main: { ...usedCarBonus, detail: 'no seu usado!' } },
        'Super bônus no seu usado + 5 anos de garantia total': { main: usedCarBonus, stub: fiveYearWarranty },
        'Super bônus no seu usado + Taxa 0%': { main: usedCarBonus, stub: { eyebrow: 'Taxa', title: '0%' } },
        'Taxa 0% em 36x': { main: { eyebrow: 'Taxa', title: '0%' }, stub: { eyebrow: 'em', title: '36x' } },
        'TAXA ZERO': { icon: 'financiamento', main: { eyebrow: 'Taxa', title: 'Zero' } },
        'TAXA ZERO EM 30X': { main: { eyebrow: 'Taxa', title: 'Zero' }, stub: { eyebrow: 'em', title: '30x' } }
    };
    function normalizeBadge(label) {
        return label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/!+$/, '');
    }
    const couponDesigns = new Map(Object.entries(offerBadgeCatalog).map(([label, design]) => [normalizeBadge(label), design]));
    const couponSymbols = {
        campanha: React.createElement(React.Fragment, null,
            React.createElement("path", { d: "M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" }),
            React.createElement("path", { d: "M14.5 8v2m0 2v2m0 2v2" })),
        garantia: React.createElement(React.Fragment, null,
            React.createElement("path", { d: "M12 3 4.5 6v5.5c0 4.2 3 7.5 7.5 9.5 4.5-2 7.5-5.3 7.5-9.5V6z" }),
            React.createElement("path", { d: "m8.5 12 2.4 2.4 4.7-5" })),
        presente: React.createElement(React.Fragment, null,
            React.createElement("path", { d: "M3 9h18v4H3zm2 4v7h14v-7M12 9v11" }),
            React.createElement("path", { d: "M12 9C8 9 6 8 6 6a2 2 0 0 1 4-1c1 1 2 4 2 4Zm0 0c4 0 6-1 6-3a2 2 0 0 0-4-1c-1 1-2 4-2 4Z" })),
        bonus: React.createElement(React.Fragment, null,
            React.createElement("path", { d: "M3.5 4h8l9 9-7 7-10-10z" }),
            React.createElement("circle", { cx: "8.3", cy: "8", r: "1" })),
        documento: React.createElement(React.Fragment, null,
            React.createElement("rect", { x: "2.5", y: "5.5", width: "19", height: "13", rx: "2" }),
            React.createElement("path", { d: "M6.5 9h2m7 0h2m-11 5h11" })),
        financiamento: React.createElement(React.Fragment, null,
            React.createElement("path", { d: "m6 18 12-12" }),
            React.createElement("circle", { cx: "7.5", cy: "7.5", r: "2.5" }),
            React.createElement("circle", { cx: "16.5", cy: "16.5", r: "2.5" }))
    };
    function CouponFace({ className, face, icon }) {
        return React.createElement("div", { className: className, "aria-hidden": "true" },
            face?.eyebrow && React.createElement("span", null, face.eyebrow),
            face?.title && React.createElement("strong", { "data-long": face.title.length > 8 || undefined }, face.title),
            face?.detail && React.createElement("small", null, face.detail),
            face?.items && React.createElement("ul", null, face.items.map(item => React.createElement("li", { key: item }, item))),
            icon && React.createElement("svg", { className: "j-coupon-symbol", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.55", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, couponSymbols[icon]));
    }
  const compactOfferBadges = new Map(Object.entries({
  "Aqui dá negócio": "Aqui dá negócio",
  "5 anos de garantia": "5 anos de garantia",
  "5 anos de garantia total": "5 anos de garantia total",
  "5 cortesias": "5 cortesias",
  "bônus exclusivo": "Bônus exclusivo",
  "Bônus no seu usado + 5 anos de garantia total": "Bônus no usado + 5 anos de garantia",
  "emplacamento grátis": "Emplacamento grátis",
  "Emplacamento grátis + 5 anos de garantia total": "Emplacamento grátis + garantia",
  "Entrada reduzida": "Entrada reduzida",
  "IPVA 2026 e 2027 Grátis + Taxa 0% em 24x": "IPVA grátis + taxa 0% em 24x",
  "Jorlan sem Fronteiras | IPVA 2026 e 2027 Grátis": "IPVA 2026 e 2027 grátis",
  "Oferta do Mês!": "Oferta do mês",
  "OFERTA ESPECIAL": "Oferta especial",
  "Oferta imperdível!": "Oferta imperdível",
  "Oferta única!": "Oferta única",
  "Opcionais Sensor de Ré | Roda de Liga | 5 Anos de Garantia": "Opcionais + 5 anos de garantia",
  "Opcionais Sensor de Ré | Roda de Liga | 5 Anos de Garantia | E mais Banco de Couro Grátis": "Opcionais + couro grátis",
  "Super bônus no seu usado!": "Super bônus no usado",
  "Super bônus no seu usado + 5 anos de garantia total": "Super bônus + garantia",
  "Super bônus no seu usado + Taxa 0%": "Super bônus + taxa 0%",
  "Taxa 0% em 36x": "Taxa 0% em 36x",
  "TAXA ZERO": "Taxa zero",
  "TAXA ZERO EM 30X": "Taxa zero em 30x"
}).map(([label, copy])=>[normalizeBadge(label), copy]));
  function mobileOfferBadge(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const label = value.trim().replace(/\s+/g, ' ');
    const copy = compactOfferBadges.get(normalizeBadge(label)) || label;
    return React.createElement("span", { className: "j-mobile-campaign", title: label, "aria-label": label, role:"img" }, copy);
  }

    function renderOfferBadge(value, besidePrice = false) {
        if (typeof value !== 'string')
            return null;
        const label = value.trim().replace(/\s+/g, ' ');
        if (!label)
            return null;
        const compact = !besidePrice && mobileOfferBadge(label);
        const design = couponDesigns.get(normalizeBadge(label));
        const plus = React.createElement("span", { className: "j-coupon-plus", "aria-hidden": "true" }, "+");
        if (!design)
            return React.createElement(React.Fragment, null, compact, React.createElement("span", { className: 'j-legacy-offer-badge j-offer-tag' + (label.length > 24 ? ' j-offer-tag--long' : '') },
                React.createElement("span", null, label),
                plus));
        return React.createElement(React.Fragment, null, compact, React.createElement("div", { className: 'j-legacy-offer-badge j-offer-coupon' + (design.stub ? '' : ' j-coupon-single'), 'data-champagne':label === 'Aqui dá negócio' || undefined },
            React.createElement("span", { className: "j-sr" }, label),
            React.createElement(CouponFace, { className: "j-coupon-main", face: design.main }),
            React.createElement(CouponFace, { className: "j-coupon-stub", face: design.stub, icon: design.icon }),
            plus));
    }
    function OfferCardHeading({ name, terms, summary, badgeLabel }) {
        const dialog = useRef(null);
        return React.createElement("header", { className: "j-offer-head" },
            React.createElement("h3", null, name),
            React.createElement("button", { type: "button", className: "j-offer-info", "aria-label": 'Mais informações sobre ' + name, title: "Mais informa\u00E7\u00F5es", "aria-haspopup": "dialog", onClick: () => dialog.current.showModal() },
                React.createElement("svg", { viewBox: "0 0 24 24", width: "26", height: "26", fill: "none", "aria-hidden": "true" },
                    React.createElement("circle", { cx: "12", cy: "12", r: "9.4", fill: "currentColor", fillOpacity: ".08", stroke: "currentColor", strokeWidth: "1.5" }),
                    React.createElement("circle", { cx: "12", cy: "8", r: "1.15", fill: "currentColor" }),
                    React.createElement("path", { d: "M12 11v5", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" }))),
            React.createElement("dialog", { ref: dialog, className: "j-dialog j-offer-regulation", "aria-label": 'Regulamento da oferta · ' + name, onClick: e => { if (e.target === dialog.current)
                    dialog.current.close(); } },
                React.createElement("div", null,
                    React.createElement("button", { type: "button", className: "j-dialog-close", "aria-label": "Fechar regulamento", onClick: () => dialog.current.close() }, "\u00D7"),
                    React.createElement("p", { className: "j-kicker" }, "Regulamento da oferta"),
                    React.createElement("h2", null, name),
                    summary && React.createElement("div", { className: "j-regulation-summary" },
                        React.createElement("h3", null, "O que vale para esta oferta"),
                        React.createElement("p", null, summary)),
                    badgeLabel && React.createElement("p", { className: "j-regulation-mobile-badge" }, React.createElement("strong", null, "Destaque da oferta:"), " ", badgeLabel),
                    React.createElement("p", { className: "j-regulation-text" }, terms || 'O regulamento desta oferta ainda não foi informado.'))));
    }
    function SampleOfferCard({ offer, onContact, previewBadge, comparison, showEntry = false, collapseContact = false }) {
        const [proposal, setProposal] = useState(false);

        const query = '(max-width:600px)';
        const [mobile, setMobile] = useState(() => collapseContact && window.matchMedia(query).matches);
        useEffect(() => {
            if (!collapseContact) return;
            const mq = window.matchMedia(query);
            const change = (e) => { setMobile(e.matches); };
            mq.addEventListener('change', change);
            return () => mq.removeEventListener('change', change);
        }, [collapseContact]);

        const profile = cardColors[offer.slug] || 'azul-boreal';
        const hoverRequest = useRef(null);
        function stopHover() {
            hoverRequest.current?.abort();
            hoverRequest.current = null;
        }
        function leaveHover(event) {
            // Uma passagem já iniciada termina no centro mesmo se o ponteiro sair.
            if (event.currentTarget.dataset.offerHover !== 'drive')
                stopHover();
        }
        useEffect(() => stopHover, [profile]);
        function startHover(event) {
            if (event.pointerType !== 'mouse')
                return;
            if (event.currentTarget.dataset.offerHover === 'drive')
                return;
            const mode = matchMedia('(min-width:900px) and (any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
            if (!mode.matches || document.hidden)
                return;
            stopHover();
            const card = event.currentTarget;
            const request = new AbortController();
            hoverRequest.current = request;
            const { signal } = request;
            const delay = setTimeout(() => {
                import(data.base + 'entrada-ofertas-inteiras.js?v=' + data.offerMotionVersion)
                    .then(module => module.playOfferHover(card, signal))
                    .catch(() => request.abort());
            }, 3000);
            signal.addEventListener('abort', () => clearTimeout(delay), { once: true });
            mode.addEventListener('change', () => request.abort(), { signal });
            document.addEventListener('visibilitychange', () => { if (document.hidden)
                request.abort(); }, { signal });
        }
        // Aplicação visual no card histórico da prévia local.
        const demoCoupon = data.local && !data.widePreview && offer.expired && offer.slug === 'onix-pro-2027';
        const badge = previewBadge ?? (demoCoupon ? ipvaCouponLabel : offer.badge);
        const campaign = mobileOfferBadge(badge);
        const whatsappAction = React.createElement(ContactButton, { offer: offer, onOpen: onContact, label: React.createElement(React.Fragment, null, React.createElement("span", { className: "j-offer-copy-wide" }, "Consultar no WhatsApp"), React.createElement("span", { className: "j-offer-copy-mobile" }, "Fale no WhatsApp")) });
        const proposalAction = React.createElement("button", { type: "button", className: "j-offer-proposal", "aria-haspopup": "dialog", onClick: () => setProposal(true) },
                    React.createElement("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "none", stroke: "currentColor", strokeWidth: "1.65", strokeLinejoin: "round", "aria-hidden": "true" },
                        React.createElement("rect", { x: "2.5", y: "4.75", width: "19", height: "14.5", rx: "2.5" }),
                        React.createElement("path", { d: "m4 6.5 8 6 8-6" })),
                    React.createElement("span", { className: "j-offer-copy-wide" }, "Quero uma proposta"), React.createElement("span", { className: "j-offer-copy-mobile" }, "Pedir proposta"));
        const compareAction = comparison && React.createElement("div", { className: "j-compare-card-action" },
                    React.createElement("button", { type: "button", "aria-pressed": comparison.selected, "aria-label": comparison.action + ' · ' + offer.name, onClick: () => comparison.toggle(offer.slug) },
                        React.createElement("svg", { viewBox: "0 0 20 20", width: "17", height: "17", "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }, comparison.selected ? React.createElement("path", { d: "m3 10 4.5 4.5L17 5" }) : React.createElement(React.Fragment, null,
                            React.createElement("rect", { x: "2.5", y: "4", width: "6", height: "12", rx: "1.5" }),
                            React.createElement("rect", { x: "11.5", y: "4", width: "6", height: "12", rx: "1.5" }))),
                        React.createElement("span", { className: "j-offer-copy-wide" }, comparison.action), React.createElement("span", { className: "j-offer-copy-mobile" }, comparison.action === "Comparar versão" ? "Comparar" : comparison.action)),
                    !data.widePreview && comparison.selected && comparison.full && React.createElement("a", { href: "#comparador" }, "Ver compara\u00E7\u00E3o \u2192"));
        return React.createElement("article", { className: "j-offer-sample", "data-mobile-campaign": Boolean(campaign) || undefined, id: 'oferta-' + offer.slug, "aria-label": offer.name, tabIndex: -1, onPointerEnter: startHover, onPointerLeave: leaveHover, onPointerCancel: leaveHover, onPointerDown: leaveHover },
            React.createElement(OfferCardHeading, { name: offer.name, terms: offer.terms, summary: offer.analysis?.summary, badgeLabel: badge }),
            React.createElement("div", { className: "j-offer-prices" },
                offer.previousPrice ? React.createElement("del", null, offer.previousPrice) : React.createElement("span", { className: "j-price-label" }, offer.priceLabel),
                offer.price && React.createElement("strong", null,
                    React.createElement("span", { className: "j-sr" },
                        offer.price,
                        " ",
                        offer.priceUnit),
                    React.createElement("span", { className: "j-offer-amount", "aria-hidden": "true" }, offer.price),
                    offer.priceUnit && React.createElement("small", { "aria-hidden": "true" }, offer.priceUnit)),
                showEntry && React.createElement("span", { className: "j-offer-entry" },
                    "Entrada de ",
                    React.createElement("strong", null, offerMoney(offerEntry(offer)))),
                offer.savingCents > 0 && React.createElement("span", { className: "j-offer-saving" },
                    offerMoney(offer.savingCents),
                    " de desconto"),
                campaign),
            React.createElement("div", { className: "j-offer-car", "data-profile": profile },
                React.createElement("img", { src: data.onixMotion + profile + '.webp', alt: 'Onix Hatch em vista lateral · ' + profile.replaceAll('-', ' ') }),
                React.createElement("div", { className: "j-offer-car-layers", "aria-hidden": "true" })),
            offer.analysis?.highlight && React.createElement("p", { className: "j-offer-insight" }, offer.analysis.highlight.split(/(R\$[\s\u00a0]*[\d.]+(?:,\d{2})?(?: mil)?|\d+ parcelas|taxa zero)/gi).map((part, i) => i % 2 ? React.createElement("strong", { key: i }, part) : part)),
            React.createElement(BenefitStrip, { reserve: true, items: data.widePreview ? offer.benefits.filter(item => !/^Entrada\b/i.test(item)) : offer.benefits }),
            renderOfferBadge(badge, true),
            mobile ? React.createElement("div", { className: "j-offer-actions j-actions-mobile-direct" }, whatsappAction, proposalAction) :
                React.createElement("div", { className: "j-offer-actions" }, whatsappAction, proposalAction, compareAction),
            proposal && React.createElement(Proposal, { data: data, context: contactContext(offer), onClose: () => setProposal(false) }));
    }
    function offerMoney(cents) {
        return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: cents % 100 ? 2 : 0 });
    }
    function hasTradeBonus(offer) {
        return [offer.badge, ...offer.benefits].some(label => /^(?:super\s+)?bônus\b[^.!?]*\b(?:usado|troca)\b/i.test(label));
    }
    function sameCashTerms(a, b) {
        const conditions = offer => offer.benefits.filter(item => /taxa|entrada|parcela|troca|bônus|financ|ipva|desconto/i.test(item)).sort().join('|');
        return a.terms && a.terms === b.terms && /(?:preço|pagamento|venda)\s+à vista/i.test(a.terms) &&
            ![a, b].some(o => /^a partir de$/i.test(o.priceLabel)) &&
            a.badge === b.badge && conditions(a) === conditions(b);
    }
    const comparisonTopics = ['Preço', 'Financiamento', 'Usado na troca', 'Equipamentos'];
    function listedItems(offer) {
        return [...new Set(offer.benefits.map(value => benefitArt[value]?.[0]).filter(Boolean))];
    }
    const equipmentNames = new Map([
        ['Turbo', 'motor turbo'], ['Automático', 'câmbio automático'], ['Flex', 'motor flex'],
        ['6 airbags', '6 airbags'], ['Chave presencial', 'chave presencial'], ['Rodas de liga leve', 'rodas de liga leve']
    ]);
    function comparisonHighlights(offer, other) {
        // Catalogue-wide safety features; offer-specific warranty comes only from its own offer.
        const sharedEquipment = ['6 airbags', 'Controle de estabilidade'];
        const exactEquipment = {
            'onix-activ-2027': ['Chave presencial', 'Roda de Liga', 'Faróis Full LED']
        };
        const explicit = [
            ...(/\bturbo\b/i.test(offer.name) ? ['Turbo'] : []),
            ...(/\b(?:automático|AT)\b/i.test(offer.name) ? ['Automático'] : []),
            ...(/\bMT\b/i.test(offer.name) ? ['Câmbio manual'] : [])
        ];
        const recorded = offer.benefits.filter(value => benefitArt[value] && !/taxa/i.test(value));
        const has = new Set();
        return [...recorded, ...explicit, ...(exactEquipment[offer.slug] || []), ...sharedEquipment]
            .filter(value => {
                const label = benefitArt[value]?.[0] || value;
                if (has.has(label)) return false;
                has.add(label);
                return true;
            })
            .sort((a, b) => Number(other.benefits.includes(a)) - Number(other.benefits.includes(b)));
    }
    function CompareHighlights({ items }) {
        const [active, setActive] = useState(0);
        const ref = useRef(null);
        useEffect(() => {
            if (items.length < 2) return;
            const motion = matchMedia('(prefers-reduced-motion: reduce)');
            let timer = 0, inView = false;
            function sync() {
                clearInterval(timer);
                if (inView && !document.hidden && !motion.matches)
                    timer = setInterval(() => setActive(i => (i + 1) % items.length), 5600);
            }
            const observer = new IntersectionObserver(([entry]) => { inView = entry.intersectionRatio >= .5; sync(); }, { threshold: .5 });
            observer.observe(ref.current);
            motion.addEventListener('change', sync);
            document.addEventListener('visibilitychange', sync);
            return () => {
                clearInterval(timer);
                observer.disconnect();
                motion.removeEventListener('change', sync);
                document.removeEventListener('visibilitychange', sync);
            };
        }, [items.length]);
        return React.createElement("div", { className: "j-compare-highlight", ref: ref },
            React.createElement("button", { type: "button", className: "j-compare-highlight-cycle",
                "aria-label": 'Próximo diferencial. ' + items.map(value => benefitArt[value]?.[0] || value).join(', '),
                onClick: () => setActive(i => (i + 1) % items.length)
            }, items.map((value, index) => React.createElement("span", { key: value, "aria-hidden": "true",
                "data-current": index === active }, React.createElement(Benefit, { value: value })))));
    }
    function comparisonReading(pair, topic, items) {
        const [first, second] = pair;
        const names = pair.map(offer => offer.name.replace(/\s+20\d\d$/, ''));
        const shared = items[0].filter(item => items[1].includes(item));
        const unique = items.map(list => list.filter(item => !shared.includes(item)));
        const result = { shared, question: 'Quais são os preços e condições atuais dessas duas ofertas?' };
        if (topic === 'Financiamento') {
            const details = pair.map(offer => offer.analysis?.financing || offer.benefits.filter(x => /taxa|entrada|parcela/i.test(x)).join(' · ') || 'Consulte a entrada, o prazo e a taxa com a loja.');
            result.title = 'Entrada, taxa e prazo';
            result.financing = details[0] === details[1]
                ? [{ label: 'Nas duas versões', detail: details[0] }]
                : details.map((detail, i) => ({
                    label: names[i] === names[1 - i] ? pair[i].name + (pair[i].priceUnit ? ' · Parcelado' : ' · Preço total') : names[i],
                    detail
                }));
            result.question = second.analysis?.question || first.analysis?.question || 'Qual é a entrada, o prazo e a taxa de cada oferta?';
            return result;
        }
        if (topic === 'Usado na troca') {
            const bonus = pair.filter(hasTradeBonus);
            result.title = bonus.length ? 'Bônus para quem vai trocar' : 'Quanto fica com o seu usado?';
            result.lines = bonus.length
                ? [bonus.length === 2 ? 'Você tem bônus na troca nas duas versões.' : 'No ' + bonus[0].name + ', você tem bônus na troca.', 'Fale com a nossa equipe para avaliar seu usado e confirmar o valor do bônus.']
                : ['Fale com a nossa equipe. Vamos avaliar a possibilidade de usar seu carro na troca e calcular quanto falta para levar cada versão.'];
            result.question = 'Tenho um usado para trocar. Vocês podem avaliar meu carro e calcular a diferença para cada versão?';
            return result;
        }
        if (topic === 'Equipamentos') {
            result.title = 'O que muda a bordo';
            result.lines = unique.flatMap((list, i) => {
                const extras = list.filter(item => equipmentNames.has(item)).map(item => equipmentNames.get(item));
                return extras.length ? ['No ' + names[i] + ', você tem ' + extras.join(', ').replace(/, ([^,]+)$/, ' e $1') + '.'] : [];
            });
            result.question = 'Quais equipamentos de série mudam de uma versão para a outra?';
            return result;
        }
        if (pair.every(offer => offer.analysis?.cashCents > 0)) {
            const sorted = [...pair].sort((a, b) => a.analysis.cashCents - b.analysis.cashCents);
            const difference = sorted[1].analysis.cashCents - sorted[0].analysis.cashCents;
            result.title = difference ? offerMoney(difference) : 'Mesmo preço à vista';
            result.caption = difference ? 'de diferença à vista' : '';
            result.lines = [];
            result.question = 'Qual é o preço final de cada versão na cor que eu quero?';
            return result;
        }
        if (pair.some(offer => offer.priceUnit)) {
            result.title = pair.every(offer => offer.priceUnit) ? 'Compare também a entrada e o prazo' : 'Uma parcela e um preço total';
            result.lines = ['Para saber quanto você paga ao todo, confira a entrada, o número de parcelas, eventuais tarifas e o valor final de cada proposta.'];
            return result;
        }
        const delta = Math.abs(Math.round(first.totalPrice * 100) - Math.round(second.totalPrice * 100));
        result.title = delta ? offerMoney(delta) : 'As duas versões têm o mesmo preço';
        result.caption = delta ? (sameCashTerms(first, second) ? 'de diferença à vista' : 'de diferença entre as versões') : '';
        const initial = pair.find(o => /^a partir de$/i.test(o.priceLabel));
        if (initial) {
            result.lines = ['Esse é o preço inicial do ' + initial.name + '. Fale com a nossa equipe para conferir a configuração e o valor final.'];
            return result;
        }
        const openTerms = pair.filter(offer => offer.analysis?.confirmZeroRateTerms);
        if (openTerms.length) {
            const version = openTerms[0].name.replace(/\s+20\d\d$/, '').replace(/^Onix (?=.)/, '');
            const otherHasZero = pair.some(o => o !== openTerms[0] && o.benefits.some(item => /taxa\s*(?:0\s*%|zero)/i.test(item)));
            result.lines = [(openTerms.length === 2 ? 'Nas duas versões, você leva taxa zero.' : 'No ' + version + ', você ' + (otherHasZero ? 'também ' : '') + 'leva taxa zero.') + ' Confirme a entrada e o prazo com a loja.'];
            result.question = openTerms[0].analysis.question;
            return result;
        }
        result.lines = unique.flatMap((list, i) => {
            const item = list.find(value => equipmentNames.has(value)) || list[0];
            return item ? ['No ' + names[i] + ', você tem ' + (equipmentNames.get(item) || item.toLocaleLowerCase('pt-BR')) + '.'] : [];
        });
        if (!result.lines.length) {
            result.lines = [delta ? 'O ' + names[first.totalPrice < second.totalPrice ? 0 : 1] + ' é o que cabe no menor orçamento. Quer simular quanto fica para você?' : 'Quer saber qual combina com você? Nossa equipe pode montar uma proposta para cada versão.'];
        }
        return result;
    }
    function ComparisonTopics({ topics, active, onChoose }) {
        const index = topics.indexOf(active);
        const columns = topics.length;
        const markerRail=useRef(null);
        React.useLayoutEffect(()=>{
            const rail=markerRail.current;
            const marker=rail.querySelector(".j-topic-marker");
            const chosen=rail.querySelector("button[aria-pressed=true]");
            if(!chosen)return;
            function positionMarker(){
                marker.style.setProperty("--slider-x",chosen.offsetLeft+"px");
                marker.style.setProperty("--slider-w",chosen.offsetWidth+"px");
            }
            positionMarker();
            const ro=new ResizeObserver(positionMarker);
            for(const b of rail.querySelectorAll("button"))ro.observe(b);
            return ()=>ro.disconnect();
        },[active,topics.join("|")]);
        const position = {
            '--topic-count': columns, '--topic-index': index,
            '--topic-column': index % 2, '--topic-row': Math.floor(index / 2),
            '--mobile-span': columns % 2 === 1 && index === columns - 1 ? 2 : 1
        };
        return React.createElement("div", { className: "j-compare-topics", role: "group", "aria-label": "O que pesa mais na sua escolha?" },
            React.createElement("strong", null, "O que pesa mais na sua escolha?"),
            React.createElement("div", { className: "j-topic-rail" },
                React.createElement("div", { className: "j-topic-track", style: position, ref:markerRail },
                    topics.map(t => React.createElement("button", { type: "button", key: t, "aria-pressed": t === active, onClick: () => onChoose(t) }, t)),
                    React.createElement("div", { className: "j-topic-marker", "aria-hidden": "true" }, topics.map(t => React.createElement("span", { key: t }, t))))));
    }
    function comparisonPhoto(offer) {
        return data.onixMotion + (cardColors[offer.slug] || 'azul-boreal') + '.webp';
    }
    function priceCaption(offer) {
        return offer.priceUnit ? 'Entrada + parcelas de' : /^a partir de$/i.test(offer.priceLabel) ? 'A partir de' : 'Preço anunciado';
    }
    function VehiclePicker({ offers, current, other, anchor, label, motion, onChoose, onDismiss }) {
        const dialog = useRef(null);
        const list = useRef(null);
        const closing = useRef(false);
        const leaving = useRef(null);
        const entering = useRef(null);
        React.useLayoutEffect(() => {
            const panel = dialog.current;
            const trigger = anchor.current;
            panel.showModal();
            function position() {
                const r = trigger.getBoundingClientRect();
                const width = panel.offsetWidth;
                const below = window.innerHeight - r.bottom - 18;
                const above = r.top - 18;
                const up = below < 275 && above > below;
                panel.dataset.side = up ? 'above' : 'below';
                panel.style.setProperty('--picker-left', Math.max(12, Math.min(window.innerWidth - width - 12, r.right - width)) + 'px');
                panel.style.setProperty('--picker-room', Math.max(150, up ? above : below) + 'px');
                panel.style.setProperty('--picker-top', (up ? Math.max(8, r.top - panel.offsetHeight - 8) : r.bottom + 8) + 'px');
            }
            position();
            if (matchMedia("(max-width:600px) and (prefers-reduced-motion:no-preference)").matches && panel.animate) entering.current=panel.animate([{transform:"translateY(105%)"},{transform:"translateY(0)"}],{duration:320,easing:"cubic-bezier(.21,.75,.27,1)"});
            const selected = list.current.querySelector('[aria-pressed="true"]');
            selected?.focus({ preventScroll: true });
            if (selected)
                list.current.scrollTop = Math.max(0, selected.offsetTop - (list.current.clientHeight - selected.offsetHeight) / 2);
            const controller = new AbortController();
            const preference = matchMedia('(prefers-reduced-motion: reduce)');
            const stop = () => { if (preference.matches)
                controller.abort(); };
            if (!preference.matches)
                motion.current?.(list.current, controller.signal);
            preference.addEventListener('change', stop);
            window.addEventListener('resize', position);
            window.addEventListener('scroll', position, { passive: true });
            return () => {
                controller.abort();
                preference.removeEventListener('change', stop);
                window.removeEventListener('resize', position);
                window.removeEventListener('scroll', position);
                entering.current?.cancel();
                leaving.current?.cancel();
                panel.close();
                trigger?.focus({ preventScroll: true });
            };
        }, [anchor, motion]);
        function close(offer) {
            if (closing.current)
                return;
            closing.current = true;
            if (offer)
                onChoose(offer);
            const panel = dialog.current;
            if (matchMedia('(prefers-reduced-motion: reduce)').matches || !panel.animate) {
                onDismiss();
                return;
            }
            if (matchMedia("(max-width:600px)").matches) {
                const start = getComputedStyle(panel).transform;
                entering.current?.cancel();
                leaving.current = panel.animate([{transform:start},{transform:"translateY(105%)"}],{duration:260,easing:"cubic-bezier(.4,0,.8,1)",fill:"forwards"});
            } else leaving.current = panel.animate([{ opacity: getComputedStyle(panel).opacity }, { opacity: 0 }], { duration: 125, easing: 'ease-in', fill: 'forwards' });
            leaving.current.onfinish = onDismiss;
        }
        function navigate(event) {
            const buttons = [...list.current.querySelectorAll('button:not(:disabled)')];
            const index = buttons.indexOf(document.activeElement);
            let next;
            switch (event.key) {
                case 'ArrowDown':
                    next = (index + 1) % buttons.length;
                    break;
                case 'ArrowUp':
                    next = (index - 1 + buttons.length) % buttons.length;
                    break;
                case 'Home':
                    next = 0;
                    break;
                case 'End':
                    next = buttons.length - 1;
                    break;
                default: return;
            }
            event.preventDefault();
            buttons[next].focus();
        }
        return React.createElement("dialog", { className: "j-vehicle-picker", ref: dialog, "aria-labelledby": "j-picker-title", onCancel: e => { e.preventDefault(); close(); }, onClick: e => {
                if (e.target !== dialog.current)
                    return;
                const r = dialog.current.getBoundingClientRect();
                if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
                    close();
            } },
            React.createElement("header", null,
                React.createElement("strong", { id: "j-picker-title" }, "Escolha a vers\u00E3o"),
                React.createElement("button", { type: "button", "aria-label": "Fechar seletor", onClick: () => close() },
                    React.createElement("svg", { viewBox: "0 0 24 24", width: "18", height: "18", fill: "none", stroke: "currentColor", strokeWidth: "1.8", "aria-hidden": "true" },
                        React.createElement("path", { d: "m6 6 12 12M18 6 6 18" })))),
            React.createElement("ul", { ref: list, onKeyDown: navigate }, offers.map((offer, i) => React.createElement("li", { key: offer.slug, style: { '--row-delay': Math.min(i, 5) * 16 + 'ms' } },
                React.createElement("button", { type: "button", "aria-pressed": offer === current, disabled: offer === other, onClick: () => close(offer) },
                    React.createElement("span", { className: "j-picker-thumb" },
                        React.createElement("img", { src: comparisonPhoto(offer), alt: "", width: "94", height: "39" })),
                    React.createElement("span", { className: "j-picker-detail" },
                        React.createElement("strong", null, label(offer)),
                        React.createElement("small", null,
                            offer.priceUnit ? 'Entrada + ' : /^a partir de$/i.test(offer.priceLabel) ? 'A partir de ' : '',
                            offer.price,
                            offer.priceUnit)),
                    offer === current && React.createElement("span", { className: "j-picker-check", "aria-hidden": "true" }, "\u2713"),
                    offer === other && React.createElement("small", { className: "j-picker-other" }, "Na outra op\u00E7\u00E3o"))))));
    }
    function PlanSlider({ plans }) {
        const [index, setIndex] = useState(0);
        const [progress, setProgress] = useState(0);
        const current = useRef(0);
        const [manual, auto] = plans.map(o => o.analysis.plan);
        React.useLayoutEffect(() => {
            const start = current.current, quiet = matchMedia('(prefers-reduced-motion: reduce)');
            let frame = 0;
            function update(value) { current.current = value; setProgress(value); }
            function finish() { cancelAnimationFrame(frame); update(index); }
            if (start === index || quiet.matches) {
                finish();
                return;
            }
            const began = performance.now();
            function tick(now) {
                const t = Math.min(1, (now - began) / 420);
                update(start + (index - start) * (1 - (1 - t) ** 3));
                if (t < 1)
                    frame = requestAnimationFrame(tick);
            }
            frame = requestAnimationFrame(tick);
            quiet.addEventListener('change', finish);
            return () => { cancelAnimationFrame(frame); quiet.removeEventListener('change', finish); };
        }, [index]);
        const total = p => p.entryCents + p.months * p.monthlyCents;
        const metrics = [
            [manual.months + ' parcelas de', manual.monthlyCents, auto.monthlyCents],
            ['Entrada', manual.entryCents, auto.entryCents], ['Total a prazo', total(manual), total(auto)]
        ];
        return React.createElement("section", { className: "j-plan-slider", "aria-label": "Compare os planos de financiamento" },
            React.createElement("div", null,
                React.createElement("h3", null, "O que muda no seu bolso?"),
                React.createElement("div", { className: "j-plan-control", "data-end": index === 1, onTouchStart:e=>{e.currentTarget.dataset.touchX=e.touches[0].clientX;}, onTouchEnd:e=>{if(!matchMedia("(max-width:600px)").matches)return; const delta=e.changedTouches[0].clientX-Number(e.currentTarget.dataset.touchX);if(Math.abs(delta)>30)setIndex(delta>0?1:0);} },
                    plans.map((o, i) => React.createElement("button", { key: o.slug, type: "button", "aria-pressed": i === index, onClick: () => setIndex(i) }, o.analysis.plan.gearbox)),
                    React.createElement("label", { className: "j-plan-range" },
                        React.createElement("span", { "aria-hidden": "true" },
                            React.createElement("i", null)),
                        React.createElement("input", { type: "range", min: "0", max: "1", step: "1", value: index, "aria-label": "Escolher plano de financiamento", "aria-valuetext": plans[index].analysis.plan.gearbox, onChange: e => setIndex(Number(e.target.value)) })))),
            React.createElement("div", { className: "j-plan-values" }, metrics.map(([label, a, b]) => {
                const value = progress === 0 ? a : progress === 1 ? b : Math.round((a + (b - a) * progress) / 100) * 100;
                return React.createElement("div", { key: label },
                    React.createElement("small", null, label),
                    React.createElement("strong", { "aria-hidden": "true" }, offerMoney(value)),
                    React.createElement("span", { className: "j-sr" }, offerMoney(index ? b : a)));
            })),
            React.createElement("p", {className:"j-plan-comparison-wide"},
                "Do manual para o autom\u00E1tico, s\u00E3o ",
                React.createElement("strong", null,
                    offerMoney(auto.monthlyCents - manual.monthlyCents),
                    " a mais por m\u00EAs"),
                " e ",
                offerMoney(auto.entryCents - manual.entryCents),
                " a mais na entrada."),
            React.createElement("div", {className:"j-plan-comparison-mobile",hidden:true},
                React.createElement("small", null, "Do manual para o automático"),
                React.createElement("strong", null, "+", offerMoney(auto.monthlyCents - manual.monthlyCents), "/mês"),
                React.createElement("span", null, React.createElement("b", null, "+", offerMoney(auto.entryCents - manual.entryCents)), " na entrada")));
    }
    function offerPriceRow(offer) {
        const cash = offer.analysis?.cashCents;
        return { label: offer.name, value: cash ? offerMoney(cash) : offer.price,
            caption: cash ? 'à vista na cor azul' : offer.priceUnit ? 'por mês, mais entrada' : /^a partir de$/i.test(offer.priceLabel) ? 'a partir de' : 'preço anunciado' };
    }
    function PriceRows({ pair }) {
        return React.createElement("dl", { className: "j-price-rows" }, pair.map(offer => {
            const row = offerPriceRow(offer);
            return React.createElement("div", { key: offer.slug },
                React.createElement("dt", null, row.label),
                React.createElement("dd", null,
                    React.createElement("strong", null, row.value),
                    React.createElement("small", null, row.caption)));
        }));
    }
    function mobilePlan(offer) {
        const source = offer.analysis?.financing || '';
        const plan = offer.analysis?.plan;
        const rate = source.match(/taxa anunciada de\s+([\d,]+%\s+ao m[eê]s)/i)?.[1] ||
            (/taxa zero/i.test(source) ? 'Taxa zero' : '');
        const installments = source.match(/\bem (\d+) parcelas/i)?.[1];
        return [
            plan?.entryCents > 0 ? offerMoney(plan.entryCents) : '',
            plan?.monthlyCents > 0 ? offerMoney(plan.monthlyCents) + '/mês' : '',
            plan?.months ? plan.months + ' meses' : installments ? installments + ' parcelas' : '',
            rate,
            plan?.entryCents > 0 && plan?.monthlyCents > 0 && plan?.months > 0 ?
                offerMoney(plan.entryCents + plan.monthlyCents * plan.months) : ''
        ];
    }
    function MobileFinancing({ pair, label, reading }) {
        const rows = ['Entrada','Parcela','Prazo','Taxa','Total a prazo'];
        const fields = pair.map(mobilePlan);
        return React.createElement('div',{className:'j-mobile-finance'},
            React.createElement('p',{className:'j-mobile-finance-key',style:{display:'var(--finance-key-display, none)'}},pair.map((o,k)=>
                React.createElement('span',{key:o.slug},React.createElement('b',null,k+1),' ',label(o)))),
            React.createElement('dl',null,...rows.flatMap((name,i)=>{
                const available=fields.map((values,k)=>({value:values[i],name:label(pair[k]),number:k+1})).filter(v=>v.value);
                if(!available.length)return [];
                return [React.createElement('div',{key:name,className:'j-mobile-term','data-count':available.length},
                    React.createElement('dt',null,name),
                    React.createElement('dd',null,available.map(v=>React.createElement('div',{key:v.name,className:'j-mobile-term-value'},
                        React.createElement('strong',null,v.value),
                        React.createElement('small',null,v.name),
                        React.createElement('b',{className:'j-mobile-term-number',style:{display:'var(--finance-key-display, none)'},'aria-hidden':'true'},v.number)))))];
            })),
            React.createElement('details',{className:'j-mobile-finance-details'},
                React.createElement('summary',null,'Condições de financiamento'),
                React.createElement('dl',null,reading.financing.map(({label,detail})=>React.createElement('div',{key:label},
                    React.createElement('dt',null,label),React.createElement('dd',null,detail))))));
    }
    function OfferComparison({ offers, selected, onSelect, onContact, comparisonRef }) {
        const [topic, setTopic] = useState('Preço');
        const [picker, setPicker] = useState(null);
        const firstTrigger = useRef(null);
        const secondTrigger = useRef(null);
        const pickerMotion = useRef(null);
        useEffect(() => {
            // O painel abre imediatamente com CSS quando o módulo ainda não está pronto.
            import(data.base + 'seletor-comparador.js?v=' + data.pickerMotionVersion)
                .then(module => { pickerMotion.current = module.revealVehicles; })
                .catch(() => { });
        }, []);
        const plans = ['Manual', 'Automático'].map(gear => offers.find(o => o.analysis?.plan?.gearbox === gear));
        const hasPlans = plans.every(Boolean) && plans[0].analysis.plan.months === plans[1].analysis.plan.months;
        const first = offers.find(offer => offer.slug === selected[0]) || (hasPlans ? plans[0] : offers[0]);
        const second = offers.find(offer => offer.slug === selected[1] && offer !== first) || (hasPlans && plans[1] !== first ? plans[1] : offers.find(offer => offer !== first));
        const pair = [first, second];
        const items = pair.map(listedItems);
        const equipment = items.map(list => list.filter(item => equipmentNames.has(item)));
        const comparable = equipment.every(list => list.length > 0) &&
            equipment.some((list, i) => list.some(item => !equipment[1 - i].includes(item)));
        const topics = comparable ? comparisonTopics : comparisonTopics.filter(t => t !== 'Equipamentos');
        const activeTopic = topics.includes(topic) ? topic : 'Preço';
        useEffect(() => { if (topic !== activeTopic)
            setTopic(activeTopic); }, [topic, activeTopic]);
        const reading = comparisonReading(pair, activeTopic, items);
        const label = offer => offer.name + (offers.some(other => other !== offer && other.name === offer.name) ? (offer.priceUnit ? ' · Parcelado' : ' · Preço total') : '');
        const isSameName = first.name === second.name;
        const contactNames = pair.map(offer => isSameName ? label(offer) : offer.name);
        const message = 'Olá, Jorlan ' + data.shortCity + '! Estou comparando ' + contactNames.join(' e ') + '. ' + reading.question;
        return React.createElement("section", { ref: comparisonRef, id: "comparador", tabIndex: "-1", className: "j-offer-compare", "aria-labelledby": "titulo-comparador" },
            React.createElement("header", { className: "j-compare-head" },
                React.createElement("p", { className: "j-compare-kicker" }, "Comparador de vers\u00F5es"),
                React.createElement("h2", { id: "titulo-comparador" },
                    "O que muda de um ",
                    React.createElement("span", null, data.word),
                    " para o outro?")),
            React.createElement("div", { className: "j-compare-pair" }, pair.map((offer, i) => {
                const other = pair[1 - i];
                const match = offer.name.match(/^(.*) (20\d\d)$/);
                const highlights = comparisonHighlights(offer, other);
                return React.createElement("article", { className: "j-compare-choice", "data-zero-highlight": false, key: i, "aria-label": label(offer) },
                    React.createElement("header", null,
                        React.createElement("h3", null, match ? React.createElement(React.Fragment, null,
                            match[1],
                            " ",
                            React.createElement("span", null, match[2])) : offer.name),
                        React.createElement("button", { type: "button", className: "j-compare-switch", ref: i === 0 ? firstTrigger : secondTrigger, "aria-haspopup": "dialog", "aria-expanded": picker === i, "aria-label": 'Trocar versão de ' + label(offer), onClick: () => setPicker(i) },
                            "Trocar vers\u00E3o ",
                            React.createElement("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
                                React.createElement("path", { d: "m4 8 8 8 8-8" })))),
                    React.createElement("div", { className: "j-compare-price" },
                        React.createElement("span", null, priceCaption(offer)),
                        React.createElement("strong", null,
                            React.createElement("small", null, "R$"),
                            " ",
                            offer.price.replace(/^R\$\s*/, ''),
                            offer.priceUnit && React.createElement("small", null, offer.priceUnit))),
                    React.createElement("div", { className: "j-compare-car-stage" },
                        React.createElement("img", { key: offer.slug, alt: "", loading: "lazy", width: "970", height: "405", src: comparisonPhoto(offer) })),
                    React.createElement("footer", null,
                        React.createElement(CompareHighlights, { key: offer.slug, items: highlights }),
                        React.createElement("a", { href: '#oferta-' + offer.slug, className: "j-compare-deal", "aria-label": 'Ver oferta de ' + label(offer) },
                            React.createElement("svg", { width: "22", height: "22", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinejoin: "round", "aria-hidden": "true" },
                                React.createElement("path", { d: "M3 12.1 12.4 3h6.8a1.7 1.7 0 0 1 1.7 1.7v6.8l-9.1 9.3a1.5 1.5 0 0 1-2.1 0L3 14.2a1.5 1.5 0 0 1 0-2.1Z" }),
                                React.createElement("circle", { cx: "16.9", cy: "7.1", r: "1.3" })),
                            "Ver oferta")));
            })),
            hasPlans && (plans.every(o => pair.includes(o)) ? React.createElement(PlanSlider, { plans: plans }) :
                React.createElement("section", { className: "j-wallet-summary" },
                    React.createElement("h3", null, "O que muda no seu bolso?"),
                    React.createElement(PriceRows, { pair: pair }),
                    React.createElement("button", { type: "button", className: "j-plan-restore", onClick: () => onSelect(plans.map(o => o.slug)) },
                        "Comparar os planos de ",
                        plans[0].analysis.plan.months,
                        " meses"))),
            picker !== null && React.createElement(VehiclePicker, { anchor: picker === 0 ? firstTrigger : secondTrigger, offers: offers, current: pair[picker], other: pair[1 - picker], label: label, motion: pickerMotion, onDismiss: () => setPicker(null), onChoose: offer => {
                    const next = pair.map(item => item.slug);
                    next[picker] = offer.slug;
                    onSelect(next);
                } }),
            React.createElement(ComparisonTopics, { topics: topics, active: activeTopic, onChoose: setTopic }),
            React.createElement("div", { className: "j-compare-readout" },
                React.createElement("div", { className: "j-compare-reading", "aria-live": "polite", "aria-atomic": "true" },
                    React.createElement("div", { className: "j-compare-metric" },
                        React.createElement("p", null, "O que muda na pr\u00E1tica"),
                        React.createElement("h3", null, activeTopic === 'Preço' && !pair.some(offer=>offer.priceUnit) &&
                            pair.some(offer=>/^a partir de$/i.test(offer.priceLabel)) ? React.createElement(React.Fragment,null,
                                React.createElement('span',{className:'j-full-trade'},reading.title),
                                React.createElement('span',{className:'j-short-trade'},'Preços e condições')) : reading.title),
                        reading.caption && React.createElement("span", null, reading.caption)),
                    React.createElement("div", { className: "j-compare-notes" },
                        activeTopic === 'Preço' && (!hasPlans || plans.every(o => pair.includes(o))) && React.createElement(PriceRows, { pair: pair }),
                        reading.financing ? React.createElement(React.Fragment, null, React.createElement(MobileFinancing,{pair,label,reading}), React.createElement("dl", { className: "j-financing-terms" }, reading.financing.map(({ label, detail }, i) => React.createElement("div", { key: i },
                            React.createElement("dt", null, label),
                            React.createElement("dd", null, detail))))) : reading.lines.map((line, i) => React.createElement("p", { key: i }, activeTopic === "Usado na troca" && !pair.some(hasTradeBonus) ? React.createElement(React.Fragment,null,React.createElement("span",{className:"j-full-trade"},line),React.createElement("span",{className:"j-short-trade"},"Peça uma avaliação do seu usado e veja a diferença para cada versão.")) : line)),
                        !!reading.shared.length && React.createElement("p", { className: "j-compare-common" },
                            React.createElement("strong", null, "Em comum"),
                            ' ',
                            React.createElement("span", null, reading.shared.join(' · '))))),
                React.createElement(ContactButton, { onOpen: onContact, message: message, label: "Consultar no WhatsApp" })));
    }
    function HeadlineCar({ color = 'branco' }) {
        return React.createElement("i", { className: 'j-headline-car j-headline-car-' + color, "aria-hidden": "true" },
            React.createElement("img", { src: data.headlinePhotos + 'onix-' + color + '-300x181.png', width: "300", height: "181", loading: "lazy", alt: "" }));
    }
    function OfferQuestion({ offer }) {
        const [open, setOpen] = useState(false);
        const id = 'resposta-' + offer.slug;
        return React.createElement("div", { className: "j-faq-item", "data-open": open },
            React.createElement("button", { className: "j-faq-toggle", type: "button", "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open) },
                offer.analysis.faq[0],
                React.createElement("i", { "aria-hidden": "true" })),
            React.createElement("div", { className: "j-faq-fold", id: id, "aria-hidden": !open },
                React.createElement("div", null,
                    React.createElement("p", null, offer.analysis.faq[1]),
                    React.createElement("a", { tabIndex: open ? 0 : -1, href: '#oferta-' + offer.slug },
                        "Ver a oferta do ",
                        offer.name))));
    }
    function OfferQuestions({ offers }) {
        const questions = offers.filter(offer => offer.analysis?.faq);
        if (!questions.length)
            return null;
        return React.createElement("section", { className: "j-offer-questions", "aria-labelledby": "j-questions-title" },
            React.createElement("h2", { id: "j-questions-title" },
                "Antes de escolher ",
                React.createElement(HeadlineCar, { color: "vermelho" }),
                " ",
                React.createElement("strong", null, "seu Onix")),
            React.createElement("div", null, questions.map(offer => React.createElement(OfferQuestion, { key: offer.id, offer: offer }))));
    }
    function OfferHeader({ offers }) {
        const lowest = offers.reduce((best, offer) => {
            if (!(offer.totalPrice > 0))
                return best;
            return !best || offer.totalPrice < best.totalPrice ? offer : best;
        }, null);
        return React.createElement("header", { className: "j-offer-section-head" },
            React.createElement("div", { className: "j-offer-heading-copy" },
                React.createElement("h2", { className: "j-offer-section-title", id: "titulo-ofertas" },
                    "Seu ",
                    React.createElement("span", null, model)),
                React.createElement("p", { className: "j-offer-section-support" }, "Compare as vers\u00F5es e as condi\u00E7\u00F5es de pagamento.")),
            lowest && React.createElement("p", { className: "j-offer-price-block" },
                "A partir de",
                React.createElement("strong", { className: "j-starting-price" },
                    React.createElement("small", null, "R$"),
                    ' ',
                    lowest.price.replace(/^R\$\s*/, ''))),
            data.onixMotion && React.createElement("img", { className: "j-offer-profile", src: data.base + 'assets/onix-hatch/perfil-ofertas.svg', width: "505", height: "326", alt: "" }));
    }
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    // A garagem fica guardada para reutilização. A vitrine atual não monta este componente.
    function Garage({ close, onContact }) {
        const dialog = useRef(null), stage = useRef(null), pointers = useRef(new Map());
        const [photo, setPhoto] = useState(''), [error, setError] = useState('');
        const [paint, setPaint] = useState(0);
        const [placement, setPlacement] = useState({ x: 50, y: 64, scale: 70 });
        const color = data.colors[paint], gestures = pointers.current;
        useEffect(() => { const node = dialog.current; node.showModal(); return () => node.close(); }, []);
        useEffect(() => () => { if (photo)
            URL.revokeObjectURL(photo); }, [photo]);
        function upload(e) {
            const file = e.target.files?.[0];
            if (!file)
                return;
            e.target.value = '';
            if (file.type && !file.type.startsWith('image/')) {
                setError('Selecione uma foto em JPG, PNG ou WebP.');
                return;
            }
            setError('');
            setPhoto(URL.createObjectURL(file));
        }
        function bounds(x, y, scale) {
            const area = stage.current.getBoundingClientRect();
            const halfHeight = Math.min(48, scale * .5 * 809 / 1942 * area.width / area.height);
            return { scale, x: clamp(x, scale / 2, 100 - scale / 2), y: clamp(y, halfHeight, 100 - halfHeight) };
        }
        function resize(scale) { setPlacement(p => bounds(p.x, p.y, clamp(scale, 24, 96))); }
        function orbit() {
            const [a, b] = gestures.values();
            return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.hypot(a.x - b.x, a.y - b.y) } : { ...a, span: 0 };
        }
        function drag(e) {
            if (!gestures.has(e.pointerId))
                return;
            const before = orbit();
            gestures.set(e.pointerId, { x: e.clientX, y: e.clientY });
            const after = orbit(), area = stage.current.getBoundingClientRect();
            setPlacement(p => bounds(p.x + 100 * (after.x - before.x) / area.width, p.y + 100 * (after.y - before.y) / area.height, before.span > 1 ? clamp(p.scale * after.span / before.span, 24, 96) : p.scale));
        }
        function keyMove(e) {
            const move = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
            if (move) {
                e.preventDefault();
                setPlacement(p => bounds(p.x + move[0], p.y + move[1], p.scale));
            }
        }
        const message = 'Olá, Jorlan BH! Quero consultar as ofertas do ' + model + ' na cor ' + color.name + '.';
        return React.createElement("dialog", { className: "j-garage j-dialog", ref: dialog, "aria-labelledby": "j-garage-title", onCancel: close, onClick: e => { if (e.target === dialog.current)
                close(); } },
            React.createElement("div", null,
                React.createElement("button", { type: "button", className: "j-dialog-close", onClick: close, "aria-label": "Fechar garagem" }, "\u00D7"),
                React.createElement("h2", { id: "j-garage-title" },
                    "O Onix na ",
                    React.createElement("strong", null, "sua garagem")),
                React.createElement("p", null, "Escolha uma foto e arraste o carro para posicion\u00E1-lo. A foto fica s\u00F3 no seu aparelho."),
                React.createElement("div", { className: "j-garage-stage", ref: stage },
                    photo && React.createElement("img", { className: "j-garage-photo", src: photo, alt: "Sua garagem", onError: () => { setPhoto(''); setError('O navegador não conseguiu abrir essa foto. Tente JPG ou PNG.'); } }),
                    React.createElement("img", { className: "j-garage-car", src: color.image, draggable: "false", tabIndex: 0, alt: model + ' ' + color.name + '. Use as setas para mover.', style: { left: placement.x + '%', top: placement.y + '%', width: placement.scale + '%' }, onKeyDown: keyMove, onPointerDown: e => {
                            if (e.button !== 0 || gestures.size >= 2)
                                return;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            gestures.set(e.pointerId, { x: e.clientX, y: e.clientY });
                        }, onPointerMove: drag, onLostPointerCapture: e => gestures.delete(e.pointerId) })),
                React.createElement("div", { className: "j-garage-tools" },
                    React.createElement("label", { className: "j-file-control" },
                        photo ? 'Trocar foto' : 'Escolher foto',
                        React.createElement("input", { type: "file", accept: "image/*", onChange: upload })),
                    React.createElement("label", null,
                        "Tamanho do Onix",
                        React.createElement("input", { type: "range", min: "24", max: "96", value: placement.scale, onChange: e => resize(Number(e.target.value)) }))),
                error && React.createElement("p", { role: "alert" }, error),
                React.createElement("div", { className: "j-garage-footer" },
                    React.createElement("fieldset", null,
                        React.createElement("legend", null,
                            "Cor \u00B7 ",
                            React.createElement("strong", null, color.name)),
                        data.colors.map((c, i) => React.createElement("label", { className: "j-garage-paint", key: c.name, style: { '--paint': c.hex } },
                            React.createElement("input", { type: "radio", name: "garagem-cor", checked: paint === i, onChange: () => setPaint(i), "aria-label": c.name }),
                            React.createElement("i", null)))),
                    data.phone && React.createElement(ContactButton, { onOpen: onContact, message, label: "Consultar nessa cor" }))));
    }
    function offerEntry(offer) {
        return offer.analysis?.plan?.entryCents ?? offer.analysis?.entryCents;
    }
    const offerFilters = [
        { id: 'automatic', label: 'Quero um automático', matches: o => o.analysis?.plan?.gearbox === 'Automático' || /\bAT\b|automático/i.test([o.name, ...o.benefits].join(' ')) },
        { id: 'zero', label: 'Quero taxa zero', matches: o => o.analysis?.zeroRate || o.benefits.some(b => /taxa\s*(?:0\s*%|zero)/i.test(b)) },
        { id: 'entry', label: 'Quero uma entrada menor', matches: o => Number.isFinite(offerEntry(o)) },
        { id: 'trade', label: 'Tenho um usado na troca', matches: hasTradeBonus }
    ];
    function ChoicePill({ label, options, active, onChoose }) {
        const rail = useRef(null);
        const [marker, setMarker] = useState(null);
        const last = active[active.length - 1];
        React.useLayoutEffect(() => {
            const root = rail.current;
            const buttons = [...root.querySelectorAll('button')];
            const current = buttons.find(b => b.dataset.choice === last);
            if (!current) {
                setMarker(null);
                return;
            }
            function position() {
                const left = current.offsetLeft, top = current.offsetTop;
                const width = current.offsetWidth, height = current.offsetHeight;
                setMarker(previous => previous && previous.left === left && previous.top === top &&
                    previous.width === width && previous.height === height ? previous : { left, top, width, height });
            }
            position();
            const observer = new ResizeObserver(position);
            [root, ...buttons].forEach(b => observer.observe(b));
            return () => observer.disconnect();
        }, [last, options.map(o => o.id).join('|')]);
        return React.createElement("div", { className: "j-choice-pill", role: "group", "aria-label": label, ref: rail },
            last && marker && React.createElement("i", { key: marker.top, "aria-hidden": "true", style: { top: marker.top, width: marker.width,
                    height: marker.height, transform: 'translateX(' + marker.left + 'px)' } }),
            options.map(o => React.createElement("button", { key: o.id, type: "button", "data-choice": o.id, "data-current": last === o.id, "aria-pressed": active.includes(o.id), onClick: () => onChoose(o.id) }, o.label)));
    }
    function ComparisonTray({ offers, selected, toggle }) {
        const [picking, setPicking] = useState(false);
        const addButton = useRef(null), motion = useRef(null), tray = useRef(null);
        useEffect(() => {
            const observer = new IntersectionObserver(([entry]) => {
                entry.target.toggleAttribute('data-in-view', entry.isIntersecting);
            });
            observer.observe(tray.current);
            return () => observer.disconnect();
        }, []);
        const chosen = selected.map(slug => offers.find(o => o.slug === slug)).filter(Boolean);
        const full = chosen.length === 2;
        return React.createElement("aside", { ref: tray, className: "j-comparison-tray", "aria-label": "Sua compara\u00E7\u00E3o" },
            chosen.map(o => React.createElement("div", { className: "j-tray-slot", key: o.slug },
                React.createElement("img", { src: comparisonPhoto(o), alt: "" }),
                React.createElement("strong", null, o.name),
                React.createElement("button", { type: "button", className: "j-tray-remove", "aria-label": 'Remover ' + o.name + ' da comparação', onClick: () => toggle(o.slug) }, "\u00D7"))),
            !full && React.createElement("button", { type: "button", className: "j-tray-add", ref: addButton, "aria-haspopup": "dialog", onClick: () => setPicking(true) },
                React.createElement("span", { "aria-hidden": "true" }, "+"),
                "Escolher outro Onix"),
            React.createElement("button", { type: "button", className: "j-tray-view", disabled: !full, onClick: () => {
                    const section = document.getElementById('comparador');
                    section?.focus({ preventScroll: true });
                    section?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
                } },
                "Visualizar compara\u00E7\u00E3o ",
                React.createElement("span", { "aria-hidden": "true" }, "\u2192")),
            picking && React.createElement(VehiclePicker, { anchor: addButton, offers: offers, other: chosen[0], label: o => o.name, motion: motion, onChoose: o => toggle(o.slug), onDismiss: () => setPicking(false) }));
    }

    function MobileOfferFilters({region,options,active,onChoose,count}) {
      const dock=useRef(null), sheet=useRef(null), shown=useRef(false);
      const [visible,setVisible]=useState(false), [open,setOpen]=useState(false);
      useEffect(()=>{
        const node=region.current, mobile=matchMedia('(max-width:600px)');
        let frame=0;
        function measure() {
          frame=0;
          const {top,bottom}=node.getBoundingClientRect();
          const show=mobile.matches && top<window.innerHeight-(shown.current?82:110) && bottom>(shown.current?126:154);
          shown.current=show;setVisible(show);
          if(!mobile.matches && sheet.current.open) sheet.current.close();
        }
        function schedule() { if(!frame) frame=requestAnimationFrame(measure); }
        const observer=new ResizeObserver(schedule);
        observer.observe(node);
        addEventListener('scroll',schedule,{passive:true});
        addEventListener('resize',schedule);
        mobile.addEventListener('change',schedule);
        measure();
        return ()=>{
          cancelAnimationFrame(frame);
          observer.disconnect();
          removeEventListener('scroll',schedule);
          removeEventListener('resize',schedule);
          mobile.removeEventListener('change',schedule);
        };
      },[region]);
      const label=count+' '+(count===1?'oferta':'ofertas');
      const shortLabels={all:'Todas',automatic:'Automático',zero:'Taxa zero',entry:'Menor entrada',trade:'Tenho usado na troca'};
      const h=React.createElement;
      const icon=(d)=>h('svg',{width:18,height:18,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
        strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d}));
      function close(after) {
        const node=sheet.current;
        if(!node?.open || node.hasAttribute('data-closing')) return;
        let closingAnimation;
        function finish(){
          if(sheet.current!==node || !node.open) return;
          node.close();
          closingAnimation?.cancel();
          after?.();
        }
        if(matchMedia('(prefers-reduced-motion: reduce)').matches || !node.animate) {finish();return;}
        const y=getComputedStyle(node).transform;
        node.setAttribute('data-closing','');
        closingAnimation=node.animate([{transform:y==='none'?'translateY(0)':y},{transform:'translateY(104%)'}],
          {duration:245,easing:'cubic-bezier(.42,0,.72,.70)',fill:'forwards'});
        closingAnimation.finished.then(finish,finish);
      }
      return h(React.Fragment,null,
        h('button',{type:'button',ref:dock,className:'j-mobile-filter-dock','data-visible':visible,'aria-hidden':!visible,tabIndex:visible?0:-1,'aria-haspopup':'dialog',
          'aria-controls':'j-mobile-offer-filters','aria-expanded':open,
          onClick:()=>{sheet.current.removeAttribute('data-closing');sheet.current.showModal();setOpen(true);}},
          h('span',{className:'j-mobile-filter-icon'},icon('M4 7h5m4 0h7M4 12h10m4 0h2M4 17h3m4 0h9M9 5v4m9 1v4m-7 1v4')),
          h('strong',null,'Filtros'),h('span',{className:'j-mobile-filter-count'},label),icon('m7 14 5-5 5 5')),
        h('dialog',{ref:sheet,id:'j-mobile-offer-filters',className:'j-mobile-filter-sheet','aria-labelledby':'j-mobile-filter-title',
          onClick:e=>{if(e.target===e.currentTarget) close();},
          onCancel:e=>{e.preventDefault();close();},
          onClose:e=>{e.currentTarget.removeAttribute('data-closing');setOpen(false);if(dock.current?.dataset.visible==='true') dock.current.focus({preventScroll:true});}},
          h('div',{className:'j-mobile-filter-content'},
            h('header',null,h('h3',{id:'j-mobile-filter-title'},'Filtros'),
              h('button',{type:'button','aria-label':'Fechar filtros',onClick:()=>close()},icon('m6 6 12 12M18 6 6 18'))),
            h('div',{className:'j-mobile-filter-options',role:'group','aria-label':'Filtrar ofertas do Onix'},
              options.map(o=>h('button',{type:'button',key:o.id,'aria-pressed':active.includes(o.id),onClick:()=>onChoose(o.id)},shortLabels[o.id]??o.label))),
            h('button',{type:'button',className:'j-mobile-filter-confirm','aria-live':'polite',
              onClick:()=>close(()=>{
                const node=region.current, r=node.getBoundingClientRect();
                if(r.bottom<=142 || r.top>=window.innerHeight-100) node.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
              })},count?'Ver '+label:'Voltar às ofertas'))));
    }


    const offerMotionScreen = matchMedia('(max-width:600px), (min-width:1024px) and (hover:hover) and (pointer:fine)');
    const subscribeMotionScreen = notify => {
        offerMotionScreen.addEventListener('change', notify);
        return () => offerMotionScreen.removeEventListener('change', notify);
    };
    const usesOfferMotion = () => offerMotionScreen.matches;
    function OfferGallery({ offers: order, onContact, comparisonFor, selected, toggle }) {
        const [filters, setFilters] = useState([]);
        const [intro, setIntro] = useState(true);
        const gallery = useRef(null), currentResults = useRef([]);
        const filterRegion = useRef(null);
        const byEntry = filters.includes('entry');
        const filtered = React.useMemo(() => {
            if (!filters.length)
                return order;
            const active = offerFilters.filter(f => filters.includes(f.id));
            const list = order.filter(o => active.every(f => f.matches(o)));
            return byEntry ? list.sort((a, b) => offerEntry(a) - offerEntry(b)) : list;
        }, [order, filters, byEntry]);
        const enhancedMotion=React.useSyncExternalStore(subscribeMotionScreen,usesOfferMotion);
        useEffect(() => {
            if (!enhancedMotion) return;
            let cancelled=false, disconnect;
            import(data.base+'oferta-motion-inteira.js?v=1').then(module=>{
                if (!cancelled && gallery.current) disconnect=module.observeOfferCards(gallery.current);
            }).catch(()=>{ /* The registered prices and static photographs remain visible. */ });
            return () => {cancelled=true;disconnect?.();};
        }, [filtered, enhancedMotion]);
        React.useLayoutEffect(() => { currentResults.current = filtered; }, [filtered]);
        React.useLayoutEffect(() => {
            const root = gallery.current;
            const sections = [...root.querySelectorAll('.j-offer-sample > *')].map(node => ({
                node, row: parseInt(getComputedStyle(node).gridRowStart, 10) - 1
            })).filter(section => section.row >= 0 && section.row < 7);
            function align() {
                const heights = Array(7).fill(0);
                for (const { node, row } of sections) {
                    const style = getComputedStyle(node);
                    const height = node.offsetHeight + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
                    heights[row] = Math.max(heights[row], Math.ceil(height));
                }
                const template=heights.map(h=>h>0?'minmax('+h+'px,auto)':'auto').join(' ');
                if(root.style.getPropertyValue('--offer-rows')!==template)
                  root.style.setProperty('--offer-rows',template);
            }
            align();
            const observer = new ResizeObserver(align);
            for (const { node } of sections)
                observer.observe(node);
            return () => observer.disconnect();
        }, [filtered]);
        function toggleFilter(id) {
            setIntro(false);
            setFilters(active => id === 'all' ? [] : active.includes(id) ? active.filter(f => f !== id) : [...active, id]);
        }
        useEffect(() => {
            function followHash(smooth = false) {
                const target = order.find(o => '#oferta-' + o.slug === location.hash);
                if (!target)
                    return;
                const index = currentResults.current.indexOf(target);
                ReactDOM.flushSync(() => {
                    setIntro(false);
                    if (index < 0)
                        setFilters([]);
                });
                const card = document.getElementById('oferta-' + target.slug);
                if (!card)
                    return;
                card.focus({ preventScroll: true });
                const first = gallery.current.querySelector('.j-offer-sample');
                const firstRow = first && Math.abs(first.getBoundingClientRect().top - card.getBoundingClientRect().top) < 2;
                const anchor = firstRow && matchMedia('(min-width:1024px)').matches
                    ? gallery.current.querySelector('.j-gallery-toolbar') : card;
                anchor.scrollIntoView({ block: 'start', behavior: smooth === true && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
            }
            function linkClick(e) {
                const link = e.target.closest('a');
                const mobile = matchMedia('(max-width:600px)').matches;
                if ((mobile || link?.hash === location.hash) && link?.getAttribute('href')?.startsWith('#oferta-') && order.some(o => '#oferta-' + o.slug === link.hash)
                    && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    if (mobile && link.hash !== location.hash) history.pushState(null,'',link.hash);
                    followHash(mobile);
                }
            }
            const initial = requestAnimationFrame(followHash);
            window.addEventListener('hashchange', followHash);
            document.addEventListener('click', linkClick);
            return () => { cancelAnimationFrame(initial); window.removeEventListener('hashchange', followHash); document.removeEventListener('click', linkClick); };
        }, [order]);
        const options = [{ id: 'all', label: 'Mostrar todos' }, ...offerFilters.filter(f => order.some(f.matches))];
        return React.createElement("div", { className: data.onixMotion ? "j-gallery j-gallery-mobile-dock" : "j-gallery", ref: gallery },
            React.createElement("div", { className: "j-gallery-toolbar" },
                React.createElement(ChoicePill, { label: "Filtrar ofertas do Onix", options: options, active: filters.length ? filters : ['all'], onChoose: toggleFilter }),
                React.createElement("span", { className: "j-result-count", role: "status" },
                    React.createElement("b", null, filtered.length),
                    " ",
                    filtered.length === 1 ? 'oferta' : 'ofertas')),
            data.onixMotion && React.createElement(MobileOfferFilters, { region: filterRegion, options, active: filters.length ? filters : ['all'], onChoose: toggleFilter, count: filtered.length }),
            React.createElement("div", { className: "j-mobile-filter-region", ref: filterRegion },
            filtered.length ? React.createElement(OfferEntrance, { animate: intro && !enhancedMotion }, filtered.map(o => React.createElement(SampleOfferCard, { key: o.id, offer: o, onContact: onContact, comparison: comparisonFor(o), showEntry: byEntry, collapseContact: true }))) :
                React.createElement("div", { className: "j-no-offers", role: "status" },
                    React.createElement("strong", null, "Nenhuma oferta re\u00FAne essas condi\u00E7\u00F5es."),
                    React.createElement("p", null, "Retire um dos filtros para ver outras op\u00E7\u00F5es de Onix."),
                    React.createElement("button", { type: "button", onClick: () => toggleFilter('all') }, "Limpar filtros"))),
            selected.length > 0 && React.createElement(ComparisonTray, { offers: order, selected: selected, toggle: toggle }));
    }
    function Offers({ onContact, comparisonRef }) {
        const [onlyTrade, setOnlyTrade] = useState(false);
        const [selected, setSelected] = useState([]);
        function toggle(slug) {
            setSelected(current => current.includes(slug) ? current.filter(item => item !== slug) : [...current.slice(0, 1), slug]);
        }
        if (data.previewDecember && data.sampleOffers.length) {
            const activeOffers = data.sampleOffers.filter(offer => !offer.expired);
            const cards = !data.widePreview && activeOffers.length ? activeOffers : data.sampleOffers;
            const trade = cards.filter(hasTradeBonus);
            const visible = onlyTrade && trade.length ? trade : cards;
            const comparable = visible.filter(offer => offer.totalPrice > 0 || (offer.priceUnit && offer.price));
            const comparisonFor = offer => {
                if (comparable.length < 2 || !comparable.includes(offer))
                    return null;
                const marked = selected.includes(offer.slug);
                const full = selected.length === 2;
                return { selected: marked, full, toggle, action: marked ? 'Selecionado' : full ? 'Trocar 2ª opção' : 'Comparar versão' };
            };
            return React.createElement("section", { id: "ofertas", className: "j-section j-offer-stage", "aria-labelledby": "titulo-ofertas" },
                data.previewHero && data.widePreview ? React.createElement("div", { className: "j-offer-bridge" }, React.createElement(OfferHeader, { offers: cards })) : React.createElement(OfferHeader, { offers: cards }),
                React.createElement("section", { className: "j-offer-catalog", "aria-labelledby": "titulo-lista-ofertas" },
                    React.createElement("div", { className: "j-offer-list-heading" },
                        React.createElement("h2", { className: "j-offer-list-title", id: "titulo-lista-ofertas" },
                            "Qual combina ",
                            data.widePreview && React.createElement(React.Fragment, null,
                                React.createElement(HeadlineCar, null),
                                " "),
                            React.createElement("span", null, "com voc\u00EA?")),
                        React.createElement("p", null,
                            React.createElement("span", { className: "j-proposal-prompt" }, "Gostou de uma oferta?"),
                            ' ',
                            React.createElement("strong", null, "Pe\u00E7a uma proposta"),
                            " \u00E0 loja Jorlan ",
                            data.shortCity,
                            ".")),
                    !data.widePreview && trade.length > 0 && React.createElement("label", { className: "j-trade-filter" },
                        React.createElement("input", { type: "checkbox", checked: onlyTrade, onChange: e => { setOnlyTrade(e.target.checked); setSelected([]); } }),
                        " Tenho um usado na troca \u00B7 ",
                        trade.length,
                        " ",
                        trade.length === 1 ? 'oferta com bônus' : 'ofertas com bônus'),
                    data.widePreview ? React.createElement(OfferGallery, { offers: visible, onContact: onContact, comparisonFor: comparisonFor, selected: selected, toggle: toggle }) :
                        React.createElement(OfferEntrance, { key: visible === cards ? 'all' : 'trade' }, visible.map(offer => React.createElement(SampleOfferCard, { key: offer.id, offer: offer, onContact: onContact, comparison: comparisonFor(offer), collapseContact: true }))),
                    React.createElement("span", { role: "status", className: "j-sr" }, selected.length === 1 ? 'Uma oferta selecionada. Escolha a segunda.' : selected.length === 2 ? 'Duas ofertas selecionadas. Ver comparação está disponível.' : ''),
                    comparable.length >= 2 && React.createElement(OfferComparison, { comparisonRef: comparisonRef, offers: comparable, selected: selected, onSelect: setSelected, onContact: onContact })));
        }
        return React.createElement("section", { id: "ofertas", className: "j-section" },
            React.createElement("div", { className: "j-inner" },
                React.createElement("p", { className: "j-kicker" },
                    model,
                    region),
                React.createElement("h2", null,
                    "Ofertas de ",
                    data.month.toLowerCase()),
                data.offers.length ? React.createElement("div", { className: "j-cards" }, data.offers.map((o, i) => React.createElement("article", { key: i, className: "j-card" },
                    React.createElement(OfferCardHeading, { name: o.name, terms: o.terms, badgeLabel: o.badge }),
                    React.createElement("div", { className: "j-offer-body", dangerouslySetInnerHTML: { __html: o.body } }),
                    o.image && React.createElement("img", { loading: "lazy", src: o.image, alt: o.name }),
                    renderOfferBadge(o.badge),
                    React.createElement(ContactButton, { offer: o, onOpen: onContact })))) : React.createElement("div", { className: "j-empty" },
                    React.createElement("p", null,
                        "As condi\u00E7\u00F5es para o ",
                        model,
                        data.city ? ' em ' + data.city : '',
                        " est\u00E3o em atualiza\u00E7\u00E3o."),
                    React.createElement(ContactButton, { onOpen: onContact }))));
    }
    // Fotografias da Chevrolet Brasil, galeria do Onix. Os contornos usam coordenadas
    // da própria foto para que o primeiro plano e o fundo acompanhem o mesmo recorte.
    const onixPhotos = {
        exterior: [
            { file: 'galeria/dianteira.avif', caption: 'Grade e faróis', alt: 'Detalhe da dianteira do Onix azul, com grade, farol e roda em destaque.', layout: 'detail' },
            { file: 'onix-na-cidade.avif', caption: 'Onix na cidade', alt: 'Onix azul visto de frente e de lado em uma rua de paralelepípedos.',
                viewBox: '0 0 1000 500', outline: 'M146 356 Q146 323 153 296 L163 292 180 271 Q192 246 210 241 Q239 230 295 232 C349 229 413 230 444 243 Q461 249 508 284 Q524 282 528 296 Q572 306 598 320 L608 333 619 359 621 399 623 416 Q619 426 594 428 Q584 447 563 449 L417 450 Q405 468 378 464 Q345 466 337 427 L214 405 Q204 433 177 429 Q153 426 150 388 Z' },
            { file: 'galeria/onix-rs.avif', caption: 'Traseira do Onix RS', alt: 'Onix RS vermelho visto por trás, com aerofólio e rodas escuras.',
                viewBox: '0 0 1000 500', outline: 'M270 296 L271 262 280 244 285 227 296 219 322 188 320 176 Q361 170 420 170 L442 174 Q536 168 579 195 Q600 208 615 226 Q632 218 632 238 L664 248 679 265 683 281 680 322 674 330 Q668 355 649 353 Q631 353 623 331 L508 332 Q500 359 476 359 Q449 361 438 332 L353 331 Q343 356 319 353 Q295 353 290 324 L270 312 Z' },
            { file: 'galeria/onix-activ.avif', caption: 'Onix Activ em movimento', alt: 'Onix Activ branco percorrendo uma curva na estrada.', layout: 'left',
                viewBox: '0 0 2000 875', scale: 'scale(2)', outline: 'M304 233 Q308 189 322 166 L338 153 Q357 105 385 78 Q410 54 453 55 L469 64 588 70 Q618 67 637 71 L660 83 Q702 93 764 151 Q799 151 797 168 Q839 182 854 194 L870 216 882 249 880 322 876 346 863 363 Q852 414 818 414 Q769 419 750 372 L470 353 Q458 409 433 405 Q412 405 409 325 L360 308 Q351 351 326 348 Q301 348 304 316 Z' }
        ],
        interior: [
            { file: 'galeria/volante.avif', caption: 'Painel e volante', alt: 'Vista do motorista com volante Chevrolet, painel digital e central multimídia.',
                viewBox: '0 0 2000 833', scale: 'scale(2)', outline: 'M118 418 C94 252 143 119 231 53 Q283 14 366 20 Q463 13 524 60 C624 134 666 287 636 418 L584 418 Q603 374 592 342 Q551 342 491 365 L464 416 431 418 458 365 Q389 388 307 363 L341 417 308 417 Q296 376 265 358 L180 340 Q169 358 191 418 Z M175 245 Q225 243 263 218 Q353 191 468 211 Q499 224 520 233 L585 244 Q599 244 591 221 C574 151 515 88 458 74 Q380 54 308 76 Q222 96 178 208 Q161 241 175 245 Z', fillRule: 'evenodd' },
            { file: 'galeria/cabine.avif', caption: 'Interior da cabine', alt: 'Vista lateral da cabine do Onix, com bancos, console central, volante e multimídia.', layout: 'detail' },
            { file: 'galeria/climatizacao.avif', caption: 'Comandos do ar-condicionado', alt: 'Detalhe dos comandos do ar-condicionado digital no console do Onix.', layout: 'detail' }
        ]
    };
    const photoGroupNames = { exterior: 'Exterior', interior: 'Interior' };
    function PhotoControlIcon({ name }) {
        return React.createElement("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.65", strokeLinecap: "round", strokeLinejoin: "round" }, name === 'exterior' ? React.createElement(React.Fragment, null,
            React.createElement("path", { d: "M3 15.5v-3L5 11l2.4-4h7.4l3.5 4.2 2.1.8c.9.3 1.6 1.2 1.6 2.2v1.3h-2.5m-4.2 0H9m-4 0H3M6 11.1h11" }),
            React.createElement("circle", { cx: "7", cy: "15.5", r: "2" }),
            React.createElement("circle", { cx: "17.5", cy: "15.5", r: "2" })) :
            name === 'interior' ? React.createElement(React.Fragment, null,
                React.createElement("circle", { cx: "12", cy: "12", r: "9" }),
                React.createElement("circle", { cx: "12", cy: "12", r: "2.1" }),
                React.createElement("path", { d: "M3.3 10.2 10 12m10.7-1.8L14 12m-2 2.1v6.7" })) :
                React.createElement("path", { d: name === 'previous' ? 'M20 12H4m6.5-6.5L4 12l6.5 6.5' : 'M4 12h16m-6.5-6.5L20 12l-6.5 6.5' }));
    }
    function OnixPhotoGallery() {
        const gallery = useRef(null);
        const touch = useRef(null);
        const [near, setNear] = useState(false);
        const [group, setGroup] = useState('exterior');
        const [positions, setPositions] = useState({ exterior: 0, interior: 0 });
        const index = positions[group];
        const photos = onixPhotos[group];
        useEffect(() => {
            if (!('IntersectionObserver' in window)) {
                setNear(true);
                return;
            }
            const observer = new IntersectionObserver(entries => {
                if (entries.some(entry => entry.isIntersecting)) {
                    setNear(true);
                    observer.disconnect();
                }
            }, { rootMargin: '650px' });
            observer.observe(gallery.current);
            return () => observer.disconnect();
        }, []);
        function step(direction) {
            setPositions(last => ({ ...last, [group]: (last[group] + direction + photos.length) % photos.length }));
        }
        function onKeys(event) {
            if (event.altKey || event.ctrlKey || event.metaKey)
                return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                step(event.key === 'ArrowLeft' ? -1 : 1);
            }
        }
        function finishSwipe(event) {
            const start = touch.current;
            touch.current = null;
            if (!start || !event.changedTouches.length)
                return;
            const deltaX = event.changedTouches[0].clientX - start.clientX;
            const deltaY = event.changedTouches[0].clientY - start.clientY;
            if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > 1.5 * Math.abs(deltaY))
                step(deltaX > 0 ? -1 : 1);
        }
        return React.createElement("section", { className: "j-onix-photos", ref: gallery, id: "galeria-onix", "aria-labelledby": "j-photo-title", onKeyDown: onKeys },
            React.createElement("div", { className: "j-photo-screen", id: "j-photo-screen", onTouchStart: event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }, onTouchEnd: finishSwipe, onTouchCancel: () => { touch.current = null; } },
                near && Object.entries(onixPhotos).flatMap(([kind, items]) => items.map((photo, i) => {
                    const src = data.base + 'assets/onix-hatch/' + photo.file;
                    const clipId = 'j-photo-cut-' + kind + i;
                    const active = kind === group && i === index;
                    return React.createElement("div", { className: "j-photo-slide", key: photo.file, "data-kind": kind, "data-layout": photo.layout || 'cover', "data-active": active, "aria-hidden": !active },
                        React.createElement("img", { className: "j-photo-original", src: src, alt: photo.alt, decoding: "async" }),
                        React.createElement("span", { className: "j-photo-word", "aria-hidden": "true" }, kind === 'exterior' ? 'Onix' : 'Cabine'),
                        photo.outline && React.createElement("svg", { className: "j-photo-foreground", "aria-hidden": "true", focusable: "false", viewBox: photo.viewBox, preserveAspectRatio: "xMidYMid slice" },
                            React.createElement("defs", null,
                                React.createElement("clipPath", { id: clipId },
                                    React.createElement("path", { d: photo.outline, transform: photo.scale, clipRule: photo.fillRule }))),
                            React.createElement("image", { href: src, width: photo.viewBox.split(' ')[2], height: photo.viewBox.split(' ')[3], preserveAspectRatio: "none", clipPath: 'url(#' + clipId + ')' })));
                })),
                React.createElement("header", { className: "j-photo-header" },
                    React.createElement("h2", { id: "j-photo-title" }, "Galeria do Onix"),
                    React.createElement("div", { className: "j-photo-toggle", role: "group", "aria-label": "Escolher galeria" }, Object.entries(photoGroupNames).map(([kind, label]) => React.createElement("button", { type: "button", key: kind, title: label, "aria-label": label, "aria-pressed": kind === group, "aria-controls": "j-photo-screen", onClick: () => setGroup(kind) },
                        React.createElement(PhotoControlIcon, { name: kind }),
                        React.createElement("span", { "aria-hidden": "true" }, label)))))),
            React.createElement("div", { className: "j-photo-footer" },
                React.createElement("div", { className: "j-photo-caption", "aria-live": "polite", "aria-atomic": "true" },
                    React.createElement("small", null, photoGroupNames[group]),
                    React.createElement("strong", null, photos[index].caption),
                    React.createElement("span", { className: "j-sr" },
                        "Foto ",
                        index + 1,
                        " de ",
                        photos.length)),
                React.createElement("div", { className: "j-photo-pagination" },
                    React.createElement("span", { className: "j-photo-count", "aria-hidden": "true" },
                        String(index + 1).padStart(2, '0'),
                        " ",
                        React.createElement("i", null, "/"),
                        " ",
                        String(photos.length).padStart(2, '0')),
                    React.createElement("button", { type: "button", "aria-label": "Foto anterior", "aria-controls": "j-photo-screen", onClick: () => step(-1) },
                        React.createElement(PhotoControlIcon, { name: "previous" })),
                    React.createElement("button", { type: "button", "aria-label": "Pr\u00F3xima foto", "aria-controls": "j-photo-screen", onClick: () => step(1) },
                        React.createElement(PhotoControlIcon, { name: "next" })))));
    }
    function ReviewAvatar({ review, index }) {
        const [failed, setFailed] = useState(false);
        return React.createElement("span", { "aria-hidden": "true", className: 'j-review-avatar j-review-color-' + index % 5 }, review.photo && !failed
            ? React.createElement("img", { src: review.photo, alt: "", loading: "lazy", onError: () => setFailed(true) })
            : Array.from(review.name.trim())[0]?.toLocaleUpperCase('pt-BR'));
    }
    function CustomerReviews({ reviews }) {
        const viewport = useRef(null);
        const firstList = useRef(null);
        const glide = useRef(null);
        const [paused, setPaused] = useState(() => window.matchMedia('(max-width: 600px)').matches);
        const [selected, setSelected] = useState(null);
        const [subject, setSubject] = useState('');
        const fade = useRef(null);
        const subjects = [['troca', 'Como foi dar um usado na troca?'], ['atendimento', 'Como foi o atendimento?'], ['pos-venda', 'E depois da compra?']];
        const indicesFor = key => reviews.flatMap((r, i) => r.topics?.includes(key) ? [i] : []);
        function stopFade() {
            fade.current?.cancel();
            fade.current = null;
        }
        function chooseSubject(key) {
            const indices = indicesFor(key);
            const next = indices[key === subject ? (indices.indexOf(selected) + 1) % indices.length : 0];
            const view = viewport.current;
            const opacity = getComputedStyle(view).opacity;
            stopFade();
            stopGlide();
            setPaused(true);
            setSubject(key);
            if(matchMedia("(max-width:600px)").matches){
                show(next);
                return;
            }
            if (matchMedia('(prefers-reduced-motion: reduce)').matches || !view.animate) {
                show(next, 0, true);
                return;
            }
            const out = view.animate([{ opacity }, { opacity: 0 }], { duration: 125, easing: 'ease-in', fill: 'forwards' });
            fade.current = out;
            out.onfinish = () => {
                if (fade.current !== out)
                    return;
                show(next, 0, true);
                out.cancel();
                const reveal = view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 235, easing: 'ease-out' });
                fade.current = reveal;
                reveal.onfinish = () => { if (fade.current === reveal)
                    fade.current = null; };
            };
        }
        const portraitOrder = React.useMemo(() => {
            const indices = reviews.map((_, index) => index);
            for (let end = indices.length - 1; end > 0; end--) {
                const pick = Math.floor(Math.random() * (end + 1));
                [indices[end], indices[pick]] = [indices[pick], indices[end]];
            }
            return indices;
        }, [reviews]);
        function stopGlide() {
            if (glide.current)
                cancelAnimationFrame(glide.current.frame);
            glide.current = null;
        }
        useEffect(() => {
            const quiet = window.matchMedia('(prefers-reduced-motion: reduce)');
            function settle() {
                if (!glide.current)
                    return;
                const { index } = glide.current;
                stopGlide();
                const list = firstList.current, view = viewport.current;
                if (list && view)
                    view.scrollLeft = wrap(centerOf(index), list.getBoundingClientRect().width);
            }
            window.addEventListener('resize', settle);
            quiet.addEventListener('change', settle);
            return () => {
                stopFade();
                stopGlide();
                window.removeEventListener('resize', settle);
                quiet.removeEventListener('change', settle);
            };
        }, []);
        useEffect(() => {
            const view = viewport.current, list = firstList.current;
            if (!view || !list || paused || reviews.length < 2)
                return;
            const quiet = window.matchMedia('(prefers-reduced-motion: reduce)');
            let visible = false, pointer = false, focused = false;
            let frame = 0, previous = 0, carry = 0, width = list.offsetWidth;
            const size = new ResizeObserver(() => { width = list.offsetWidth; });
            size.observe(list);
            function tick(now) {
                const elapsed = previous ? Math.min(now - previous, 50) : 0;
                previous = now;
                carry += elapsed * .027;
                const step = Math.floor(carry);
                if (step && width && !glide.current) {
                    carry -= step;
                    view.scrollLeft = (view.scrollLeft + step) % width;
                }
                frame = requestAnimationFrame(tick);
            }
            function sync() {
                cancelAnimationFrame(frame);
                previous = 0;
                if (visible && !pointer && !focused && !document.hidden && !quiet.matches)
                    frame = requestAnimationFrame(tick);
            }
            const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
            observer.observe(view);
            function hover(e) { pointer = e.pointerType !== 'touch'; sync(); }
            function release() { pointer = false; sync(); }
            function touch() { pointer = true; sync(); }
            function focus() { focused = true; sync(); }
            function blur(e) { focused = view.contains(e.relatedTarget); sync(); }
            const events = { pointerenter: hover, pointerleave: release, touchstart: touch, touchend: release, touchcancel: release, focusin: focus, focusout: blur };
            Object.entries(events).forEach(([event, fn]) => view.addEventListener(event, fn, { passive: true }));
            document.addEventListener('visibilitychange', sync);
            quiet.addEventListener('change', sync);
            return () => {
                cancelAnimationFrame(frame);
                observer.disconnect();
                size.disconnect();
                Object.entries(events).forEach(([event, fn]) => view.removeEventListener(event, fn));
                document.removeEventListener('visibilitychange', sync);
                quiet.removeEventListener('change', sync);
            };
        }, [reviews, paused]);
        if (!reviews.length)
            return null;
        function wrap(value, width) { return ((value % width) + width) % width; }
        function centerOf(index) {
            const card = firstList.current.children[index];
            return card.offsetLeft + (card.getBoundingClientRect().width - viewport.current.clientWidth) / 2;
        }
        function show(index, direction = 0, instant = false) {
            const list = firstList.current, view = viewport.current;
            if (!list || !view)
                return;
            const width = list.getBoundingClientRect().width;
            if (!width)
                return;
            const i = wrap(index, reviews.length);
            const start = glide.current?.position ?? view.scrollLeft;
            const anchor = direction && glide.current ? glide.current.end : start;
            const forward = wrap(centerOf(i) - anchor, width);
            let distance = forward;
            if ((direction < 0 || (!direction && forward > width / 2)) && forward > 0)
                distance -= width;
            const end = anchor + distance;
            stopGlide();
            setSelected(i);
            setPaused(true);
            if (instant || Math.abs(end - start) < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                view.scrollLeft = wrap(end, width);
                return;
            }
            const duration = matchMedia("(max-width:600px)").matches ? Math.min(760,325+88*Math.sqrt(Math.abs(end-start)/list.children[i].offsetWidth)) : Math.min(1450, 520 + 145 * Math.sqrt(Math.abs(end - start) / list.children[i].offsetWidth));
            const started = performance.now();
            const move = { index: i, position: start, end, frame: 0 };
            glide.current = move;
            function advance(now) {
                if (glide.current !== move)
                    return;
                const t = Math.min(1, Math.max(0, (now - started) / duration));
                const ease = (1 - Math.cos(Math.PI * t)) / 2;
                move.position = start + (end - start) * ease;
                // A segunda lista mostra os mesmos cards durante a travessia da emenda.
                view.scrollLeft = wrap(move.position, width);
                if (t < 1)
                    move.frame = requestAnimationFrame(advance);
                else
                    glide.current = null;
            }
            move.frame = requestAnimationFrame(advance);
        }
        function step(direction) {
            stopFade();
            if (subject) {
                const matches = indicesFor(subject);
                show(matches[wrap(matches.indexOf(selected) + direction, matches.length)], direction);
                return;
            }
            const list = firstList.current, view = viewport.current;
            if (!list || !view)
                return;
            const width = list.getBoundingClientRect().width;
            const current = glide.current?.index ?? Array.from(list.children).reduce((best, card, i) => {
                const delta = wrap(centerOf(i) - view.scrollLeft, width);
                const distance = Math.min(delta, width - delta);
                return distance < best.distance ? { index: i, distance } : best;
            }, { index: 0, distance: Infinity }).index;
            show(current + direction, direction);
        }
        function manualScroll() {
            stopFade();
            stopGlide();
            setSubject('');
            setSelected(null);
        }
        function togglePlayback() {
            stopFade();
            stopGlide();
            setSubject('');
            setSelected(null);
            setPaused(!paused);
        }
        function portraits(indices, side) {
            return React.createElement("div", { className: 'j-portrait-wing j-portrait-' + side, style: { '--count': indices.length } }, indices.map(i => {
                const review = reviews[i];
                return React.createElement("button", { type: "button", key: review.id, "aria-label": 'Depoimento de ' + review.name, "data-topic-match": subject ? !!review.topics?.includes(subject) : undefined, "aria-pressed": selected === i, "aria-controls": "j-review-list", onClick: () => { stopFade(); setSubject(''); show(i); } },
                    React.createElement(ReviewAvatar, { review: review, index: i }));
            }));
        }
        const middle = Math.ceil(reviews.length / 2);
        function cards(copy) {
            return React.createElement("ul", { className: "j-review-list", ref: copy ? undefined : firstList, "aria-hidden": copy || undefined }, reviews.map((review, i) => React.createElement("li", { key: review.id, className: 'j-review-card' + (i % 4 === 0 ? ' is-featured' : '') + (selected === i ? ' is-selected' : '') },
                React.createElement("figure", null,
                    React.createElement("div", { className: "j-review-meta" },
                        React.createElement("span", { className: "j-review-rating", "aria-label": review.rating + ' de 5 estrelas' }, '★'.repeat(review.rating)),
                        React.createElement("span", { className: "j-review-bowtie", "aria-hidden": "true" })),
                    React.createElement("blockquote", null,
                        "\u201C",
                        review.quote,
                        "\u201D"),
                    React.createElement("figcaption", null,
                        React.createElement(ReviewAvatar, { review: review, index: i }),
                        React.createElement("span", { className: "j-review-author" },
                            React.createElement("strong", null, review.name),
                            React.createElement("small", null,
                                "Jorlan ",
                                review.store)))))));
        }
        return React.createElement("section", { id: "quem-ja-comprou", className: "j-section j-reviews", "aria-labelledby": "j-reviews-title" },
            React.createElement("header", { className: "j-reviews-header" },
                React.createElement("div", { className: "j-reviews-intro" },
                    React.createElement("h2", { id: "j-reviews-title" },
                        React.createElement("small", null, "Na Jorlan BH"),
                        " ",
                        React.createElement("span", null, "Quem compra, conta.")),
                    React.createElement("p", null, "Nas avalia\u00E7\u00F5es do Google, clientes das lojas de BH contam como foram a compra, a troca e o p\u00F3s-venda.")),
                React.createElement("div", { className: "j-review-profiles", role: "group", "aria-label": "Escolha um depoimento" },
                    portraits(portraitOrder.slice(0, middle), 'left'),
                    portraits(portraitOrder.slice(middle), 'right'))),
            React.createElement("div", { className: "j-review-topics" },
                React.createElement(ChoicePill, { label: "Assunto dos depoimentos", options: subjects.filter(([key]) => indicesFor(key).length).map(([id, label]) => ({ id, label })), active: subject ? [subject] : [], onChoose: chooseSubject })),
            React.createElement("div", { className: "j-review-viewport", ref: viewport, id: "j-review-list", onPointerDown: manualScroll, onWheel: manualScroll, onKeyDown: manualScroll, "aria-label": "Avalia\u00E7\u00F5es das lojas de Belo Horizonte", role: "region" },
                cards(false),
                reviews.length > 1 && cards(true)),
            reviews.length > 1 && React.createElement("div", { className: "j-review-controls" },
                React.createElement("button", { type: "button", "aria-label": "Depoimento anterior", "aria-controls": "j-review-list", onClick: () => step(-1) }, "\u2190"),
                React.createElement("button", { type: "button", className: "j-review-play", "aria-controls": "j-review-list", onClick: togglePlayback }, paused ? 'Retomar' : 'Pausar'),
                React.createElement("button", { type: "button", "aria-label": "Pr\u00F3ximo depoimento", "aria-controls": "j-review-list", onClick: () => step(1) }, "\u2192")));
    }
    // Destinations from the place links published by Jorlan BH. Street labels and names come from the store catalog.
    const bhLocations = [
        { id: 'catalao', label: 'Catalão', bairro: 'Alto Caiçaras', lat: -19.9025118, lon: -43.9658741 },
        { id: 'expressa', label: 'Via Expressa', bairro: 'Coração Eucarístico', lat: -19.9255321, lon: -43.9873067 },
        { id: 'barao', label: 'Barão', bairro: 'Estoril', lat: -19.9652038, lon: -43.9587869 }
    ];
    function bhDistance(a, b) {
        const rad = Math.PI / 180;
        const h = Math.sin((a.lat - b.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((a.lon - b.lon) * rad / 2) ** 2;
        return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
    }
    // Geographic origin and scale of the PBH / Prodabel street image, in atlas units.
    const bhMapMode = new URLSearchParams(location.search).get('mapa');
    const isometricMap = Boolean(data.local) && (bhMapMode === 'isometrico' || (bhMapMode === null && data.previewHero === true));
    const bhAtlas = { width: 3000, height: isometricMap ? 2600 : 1800, focusX: 1620, focusY: isometricMap ? 890 : 440, unitsPerDegree: 640 / .098 };
    const mapAsset = data.base + 'assets/mapa-isometrico/';
    const mapAngle = -38 * Math.PI / 180;
    function bhMapPoint({ lon, lat }, inclined = false) {
        const dx = (lon + 43.9715) * bhAtlas.unitsPerDegree * Math.cos(-19.9325 * Math.PI / 180);
        const dy = -(lat + 19.9325) * bhAtlas.unitsPerDegree;
        if (inclined)
            return {
                x: bhAtlas.focusX + 1.48 * (Math.cos(mapAngle) * dx - Math.sin(mapAngle) * dy),
                y: bhAtlas.focusY + 1.48 * .73 * (Math.sin(mapAngle) * dx + Math.cos(mapAngle) * dy)
            };
        return { x: bhAtlas.focusX + dx, y: bhAtlas.focusY + dy };
    }
    function useStoreCircuit(enabled) {
        const [circuit, setCircuit] = useState(null);
        useEffect(() => {
            if (!enabled)
                return;
            const request = new AbortController();
            const json = url => fetch(url, { signal: request.signal }).then(r => { if (!r.ok)
                throw Error(r.status); return r.json(); });
            Promise.all([json(mapAsset + 'entregas-bh.json?v=rede'), json(data.base + 'mapa-entregas.json'), import(data.base + 'mapa-entregas-curvas.js?v=1')])
                .then(([route, copy, delivery]) => {
                if (request.signal.aborted)
                    return;
                const routes = bhLocations.map(place => route.routes.find(r => r.store === place.id));
                if (routes.some(r => !r || r.points?.length < 2))
                    return;
                const map = delivery.createNeighborhood(routes, bhLocations.map(p => bhMapPoint(p, true)), route.connections);
                if (map)
                    setCircuit({ ...map, copy, createFlow: delivery.createDeliveryFlow });
            }).catch(() => { });
            return () => request.abort();
        }, [enabled]);
        return circuit;
    }
    function FlatMapBuilding({ node }) {
        const shop = node.kind === 'store', mirror = node.nx < 0 ? -1 : 1;
        return React.createElement("g", { transform: 'translate(' + node.x + ' ' + node.y + ')', className: "j-bh-flat-building" },
            React.createElement("g", { transform: 'scale(' + mirror + ' 1)' },
                React.createElement("path", { d: "M-53-21 -15-39 29-24 0-7Z", fill: shop ? '#e0eaf0' : '#8fa8ba' }),
                React.createElement("path", { d: "M-53-21 0-7 0 6 -53-9Z", fill: shop ? '#87b4ce' : '#a5b8c4' }),
                React.createElement("g", { transform: "matrix(.94,-.42,0,1,0,5)" },
                    React.createElement("rect", { x: "0", y: "-31", width: "32", height: "30", fill: shop ? '#adcddb' : '#d7d8cd' }),
                    React.createElement("rect", { x: "3", y: "-20", width: "26", height: "20", fill: "#344f62" }),
                    React.createElement("g", { className: "j-bh-flat-door" },
                        React.createElement("rect", { x: "3", y: "-20", width: "13", height: "20", fill: "#8ab1c6" })),
                    React.createElement("g", { className: "j-bh-flat-door" },
                        React.createElement("rect", { x: "16", y: "-20", width: "13", height: "20", fill: "#9ec4d3" })))),
            shop && React.createElement("image", { href: data.base + 'assets/jorlan.png', x: mirror === 1 ? 0 : -33, y: "-32", width: "33", height: "7" }));
    }
    function StoreCircuit({ circuit, scale, paused, selectedId }) {
        const sceneRoot = useRef(null), fleet = useRef(null), surface = useRef(null), refresh = useRef(null);
        const settings = useRef({ scale, paused });
        React.useLayoutEffect(() => { settings.current = { scale, paused }; refresh.current?.(); }, [scale, paused]);
        useEffect(() => {
            const root = sceneRoot.current, icons = fleet.current, canvas = surface.current;
            const bubbles = Array.from(root.closest('.j-bh-atlas').querySelectorAll('.j-bh-delivery-bubble'));
            const panels = Array.from(root.querySelectorAll('.j-bh-flat-building'), b => b.querySelectorAll('.j-bh-flat-door'));
            const inventory = data.widePreview ? data.sampleOffers : data.offers;
            const flow = circuit.createFlow(circuit, circuit.copy, data.word, inventory, data.colors.map(c => c.hex).filter(Boolean));
            let frame = 0, last = null, seconds = 0, visible = false, disposed = false, engine = null, loading = false;
            function draw() {
                const state = flow.evaluate(seconds);
                root.dataset.fleetSize=String(state.poses.length);
                if (engine)
                    engine.render(state, settings.current.scale);
                else {
                    state.poses.forEach((p, i) => {
                        const icon = icons.children[i];
                        icon.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + Math.atan2(p.dy, p.dx) * 180 / Math.PI + ')');
                        icon.style.visibility = p.visible ? 'visible' : 'hidden';
                        icon.style.color = p.color;
                    });
                    state.doors.forEach((open, i) => {
                        panels[i][0].setAttribute('transform', 'translate(' + (-12.8 * open) + ' 0)');
                        panels[i][1].setAttribute('transform', 'translate(' + (12.8 * open) + ' 0)');
                    });
                }
                for (const { index, text, age } of state.events) {
                    const el = bubbles[index], show = text && age >= 0 && age < 4.7;
                    if(!el)continue;
                    if (el.hidden === !!show)
                        el.hidden = !show;
                    if (!show)
                        continue;
                    if (el.lastElementChild.textContent !== text)
                        el.lastElementChild.textContent = text;
                    el.style.opacity = Math.min(1, age / .34, (4.7 - age) / .65);
                    el.style.setProperty('--rise', (-4 - 12 * age / 4.7) + 'px');
                }
            }
            function tick(now) {
                if (last !== null)
                    seconds += Math.min(now - last, 90) / 1000;
                last = now;
                draw();
                frame = requestAnimationFrame(tick);
            }
            async function loadModels() {
                if (loading)
                    return;
                loading = true;
                try {
                    const { createMapFleet } = await import(data.base + 'mapa-carrinhos-trafego.js?v=1');
                    if (disposed)
                        return;
                    engine = createMapFleet(canvas, circuit, () => { if (!disposed && engine && visible)
                        draw(); });
                    draw();
                    root.dataset.renderer = 'webgl';
                }
                catch {
                    root.dataset.renderer = 'vector';
                }
            }
            function sync() {
                cancelAnimationFrame(frame);
                last = null;
                if (!visible || document.hidden)
                    return;
                draw();
                loadModels();
                if (!settings.current.paused)
                    frame = requestAnimationFrame(tick);
            }
            function lost(event) { event.preventDefault(); engine?.dispose(); engine = null; root.dataset.renderer = 'vector'; draw(); }
            function restored() { loading = false; sync(); }
            refresh.current = sync;
            const observer = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= 0.12; sync(); }, { threshold: 0.12 });
            observer.observe(root.closest('.j-bh-map'));
            document.addEventListener('visibilitychange', sync);
            canvas.addEventListener('webglcontextlost', lost);
            canvas.addEventListener('webglcontextrestored', restored);
            return () => {
                disposed = true;
                refresh.current = null;
                cancelAnimationFrame(frame);
                observer.disconnect();
                document.removeEventListener('visibilitychange', sync);
                canvas.removeEventListener('webglcontextlost', lost);
                canvas.removeEventListener('webglcontextrestored', restored);
                engine?.dispose();
            };
        }, [circuit]);
        const b = circuit.bounds;
        const layer = { left: 100 * b.x / bhAtlas.width + '%', top: 100 * b.y / bhAtlas.height + '%', width: 100 * b.width / bhAtlas.width + '%', height: 100 * b.height / bhAtlas.height + '%' };
        const roadWidth = Math.max(2.8, Math.min(6.5, 6.8 * scale)) / scale;
        return React.createElement("div", { className: "j-bh-trip", ref: sceneRoot, style: layer, "aria-hidden": "true" },
            React.createElement("svg", { className: "j-bh-circuit", viewBox: [b.x, b.y, b.width, b.height].join(' '), shapeRendering: "geometricPrecision", focusable: "false" },
                React.createElement("defs", null,
                    React.createElement("path", { id: "j-bh-store-circuit", d: circuit.d }),
                    React.createElement("linearGradient", { id: "j-bh-asphalt", x1: "0%", y1: "10%", x2: "90%", y2: "80%" },
                        React.createElement("stop", { stopColor: "#2699e5" }),
                        React.createElement("stop", { offset: ".55", stopColor: "#2588dc" }),
                        React.createElement("stop", { offset: "1", stopColor: "#246bc4" })),
                    React.createElement("g", { id: "j-bh-onix-icon", strokeLinejoin: "round" },
                        React.createElement("path", { d: "M-17-4q1-5 7-6l13 .2q7 0 12 4 4 2.8 3.4 8.1Q18 8 12 9.8L-9 10q-7 0-8-4z", fill: "#2c5985", opacity: ".24", transform: "translate(0 1.8)" }),
                        React.createElement("path", { d: "M-17-4q1-5 7-6l13 .2q7 0 12 4 4 2.8 3.4 8.1Q18 8 12 9.8L-9 10q-7 0-8-4z", fill: "#174579", stroke: "#fff", strokeWidth: "2.7" }),
                        React.createElement("path", { d: "M-15.5-3.5q.6-4.3 6.2-5l13 .3q6.1 0 11 3.3 2.7 2 2.4 5.4-.4 4.4-5.5 5.6l-20.3.3q-5.9 0-6.8-3.6z", fill: "currentColor" }),
                        React.createElement("path", { d: "M-13.1-3.3q.3-2.8 3.2-3.6l2.1-.1q-2.7 4.2-1.1 10.4l-2.3-.5q-2.1-.8-2.2-3.3z", fill: "#28547e" }),
                        React.createElement("path", { d: "M1.9-7.1q4.1-.1 6.1 1.5 3.8 4.6 1.1 9.9l-6.4.7Q5.6-.5 1.9-7.1Z", fill: "#173c69" }),
                        React.createElement("path", { d: "M4.5-6.1q2.3.3 3.3 1.9l.7 1.6-3.2-1z", fill: "#b8ecff" }),
                        React.createElement("path", { d: "M-6.9-6.8q3.8-.9 6.2-.1M-6.8 4.6l7.5.2", fill: "none", stroke: "#fff", strokeOpacity: ".8", strokeWidth: "1.15", strokeLinecap: "round" }),
                        React.createElement("path", { d: "m12.7-5.1 2.6 1.7m-2.1 7.3 2.3-1", stroke: "#f7fdff", strokeWidth: "2.2", strokeLinecap: "round" }),
                        React.createElement("path", { d: "M-15-2.5v1.8m.3 3v1.5", stroke: "#ff9f85", strokeWidth: "1.3", strokeLinecap: "round" }),
                        React.createElement("path", { d: "M12-.7h1.3v-.8h1.8v.8h1.3l-.5 1.2h-.8v.7h-1.8V.5h-1.8z", fill: "#ffcf68" }),
                        React.createElement("path", { d: "M-10.8 8.2h3.2m12.8-.5h3.5", stroke: "#103059", strokeWidth: "2", strokeLinecap: "round" }))),
                React.createElement("g", { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" },
                    React.createElement("use", { href: "#j-bh-store-circuit", transform: "translate(0 1.7)", stroke: "#586f9a", opacity: ".25", strokeWidth: roadWidth + 1.8 / scale }),
                    React.createElement("use", { href: "#j-bh-store-circuit", stroke: "#e3f4ff", strokeWidth: roadWidth + 1.2 / scale }),
                    React.createElement("use", { href: "#j-bh-store-circuit", stroke: "url(#j-bh-asphalt)", strokeWidth: roadWidth })),
                circuit.nodes.slice(0, 3).map((node, i) => React.createElement("g", { key: i, transform: 'translate(' + (node.x - node.nx * 22) + ' ' + (node.y - node.ny * 22) + ')', className: 'j-bh-ground' + (bhLocations[i].id === selectedId ? ' is-current' : '') },
                    React.createElement("ellipse", { rx: "52", ry: "26" }),
                    React.createElement("ellipse", { className: "j-bh-wave", rx: "52", ry: "26", style: { animationDelay: (-1.8 * i) + 's' } }))),
                React.createElement("g", { ref: fleet, className: "j-bh-fleet" }, Array.from({length:circuit.fleetSize},(_, i) => React.createElement("g", { key: i },
                    React.createElement("use", { href: "#j-bh-onix-icon", transform: "scale(1.10)" })))),
                React.createElement("g", { className: "j-bh-flat-buildings" }, circuit.nodes.map(n => React.createElement(FlatMapBuilding, { key: n.index, node: n })))),
            React.createElement("canvas", { className: "j-bh-car-scene", ref: surface }));
    }
    function StoreGlyph({ name }) {
        const path = {
            locate: 'M19.5 12a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM12 2v4m0 12v4M2 12h4m12 0h4',
            directions: 'M12 2 22 12 12 22 2 12 12 2ZM8.5 15.5v-4h7m-2.6-2.6 2.6 2.6-2.6 2.6'
        };
        return React.createElement("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round" },
            React.createElement("path", { d: path[name] }));
    }
    const bhRouter = 'https://routing.openstreetmap.de/routed-car/';
    function routeCoordinate(point) { return point.lon.toFixed(4) + ',' + point.lat.toFixed(4); }
    // The public routing service is used only in the local wide preview, after a visitor requests it.
    function useStoreDirections(stores, position, selected, onRecommend) {
        const [matrix, setMatrix] = useState(null);
        const [line, setLine] = useState(null);
        const lastRequest = useRef(0);
        useEffect(() => {
            if (!position || position.kind !== 'near' || !data.local)
                return;
            const controller = new AbortController();
            const delay = Math.max(0, lastRequest.current + 1200 - Date.now());
            let timeout;
            const start = setTimeout(async () => {
                lastRequest.current = Date.now();
                timeout = setTimeout(() => controller.abort(), 6000);
                try {
                    const points = [position, ...stores].map(routeCoordinate).join(';');
                    const targets = stores.map((_, i) => i + 1).join(';');
                    const response = await fetch(bhRouter + 'table/v1/driving/' + points + '?sources=0&destinations=' + targets + '&annotations=duration', { signal: controller.signal, credentials: 'omit' });
                    if (!response.ok)
                        return;
                    const result = await response.json(), times = result.durations?.[0];
                    if (controller.signal.aborted || result.code !== 'Ok' || !Array.isArray(times) || times.length !== stores.length || !times.every(t => Number.isFinite(t) && t >= 0))
                        return;
                    const fastest = stores[times.indexOf(Math.min(...times))].id;
                    setMatrix({ position, times, fastest });
                    onRecommend(fastest, position);
                }
                catch { /* The local, labeled straight-line comparison remains available. */ }
                finally {
                    clearTimeout(timeout);
                }
            }, delay);
            return () => { clearTimeout(start); clearTimeout(timeout); controller.abort(); };
        }, [stores, position, onRecommend]);
        const current = matrix?.position === position ? matrix : null;
        useEffect(() => {
            if (!current)
                return;
            const controller = new AbortController();
            let timeout;
            const start = setTimeout(async () => {
                lastRequest.current = Date.now();
                timeout = setTimeout(() => controller.abort(), 6000);
                try {
                    const coords = [position, selected].map(routeCoordinate).join(';');
                    const response = await fetch(bhRouter + 'route/v1/driving/' + coords + '?overview=simplified&geometries=geojson&steps=false', { signal: controller.signal, credentials: 'omit' });
                    if (!response.ok)
                        return;
                    const result = await response.json(), points = result.routes?.[0]?.geometry?.coordinates;
                    if (controller.signal.aborted || result.code !== 'Ok' || !Array.isArray(points) || points.length < 2)
                        return;
                    const path = points.map(([lon, lat]) => bhMapPoint({ lon, lat }, isometricMap)).map(({ x, y }) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
                    setLine({ position, id: selected.id, path });
                }
                catch { /* A route is drawn only when a street itinerary is returned. */ }
                finally {
                    clearTimeout(timeout);
                }
            }, Math.max(250, lastRequest.current + 1200 - Date.now()));
            return () => { clearTimeout(start); clearTimeout(timeout); controller.abort(); };
        }, [current, selected, position]);
        return { matrix: current, path: line?.position === position && line?.id === selected.id ? line.path : '' };
    }
    function BHStores({ stores, onContact }) {
        const [selectedId, setSelectedId] = useState(stores[0].id);
        const [position, setPosition] = useState(null), [feedback, setFeedback] = useState('');
        const [locating, setLocating] = useState(false);
        const revision = useRef(0), request = useRef(0), mapFrame = useRef(null);
        const [atlas, setAtlas] = useState(null);
        const circuit = useStoreCircuit(isometricMap);
        const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        useEffect(() => {
            if (!isometricMap)
                return;
            const media = window.matchMedia('(prefers-reduced-motion: reduce)');
            const change = () => setPaused(media.matches);
            media.addEventListener('change', change);
            return () => media.removeEventListener('change', change);
        }, []);
        React.useLayoutEffect(() => {
            const node = mapFrame.current;
            const measure = () => {
                const scale = isometricMap
                    ? Math.min(node.clientHeight / 840, Math.max(1, node.clientWidth - 50) / 820)
                    : Math.min(node.clientHeight / 640, Math.max(1, node.clientWidth - 100) / 220);
                setAtlas({ width: bhAtlas.width * scale, height: bhAtlas.height * scale,
                    left: node.clientWidth / 2 - (bhAtlas.focusX - (isometricMap ? 42 : 0)) * scale, top: node.clientHeight / 2 - (bhAtlas.focusY - (isometricMap ? 59 : 0)) * scale });
            };
            measure();
            const observer = new ResizeObserver(measure);
            observer.observe(node);
            return () => observer.disconnect();
        }, []);
        useEffect(() => () => { request.current++; }, []);
        const recommend = React.useCallback((id, pos) => { if (pos.revision === revision.current)
            setSelectedId(id); }, []);
        const selected = stores.find(s => s.id === selectedId) || stores[0];
        const { matrix, path } = useStoreDirections(stores, position, selected, recommend);
        function choose(id) { revision.current++; setSelectedId(id); }
        function locate() {
            if (locating)
                return;
            if (!window.isSecureContext || !navigator.geolocation) {
                setFeedback('Escolha a loja no mapa. Este navegador não oferece localização.');
                return;
            }
            const token = ++request.current, atClick = revision.current;
            setLocating(true);
            setPosition(null);
            setFeedback('');
            navigator.geolocation.getCurrentPosition(({ coords }) => {
                if (token !== request.current)
                    return;
                setLocating(false);
                const origin = { lat: coords.latitude, lon: coords.longitude, revision: atClick };
                const ordered = stores.map(store => ({ store, km: bhDistance(origin, store) })).sort((a, b) => a.km - b.km);
                const km = ordered[0].km, accuracyKm = coords.accuracy / 1000;
                if (km - accuracyKm > 60) {
                    setPosition({ ...origin, kind: 'far' });
                    setFeedback('Vem de outra cidade? Escolha a loja em BH e toque em “Como chegar” para ver a viagem completa.');
                    return;
                }
                if (!Number.isFinite(accuracyKm) || accuracyKm > 1.5) {
                    setFeedback(isometricMap ? 'Sua localização é aproximada. Toque na loja que quer visitar.' : 'Sua localização é aproximada. Toque na gravata da loja que quer visitar.');
                    return;
                }
                const near = { ...origin, kind: 'near', nearest: ordered[0].store.id, uncertain: ordered.length > 1 && ordered[1].km - km <= 2 * accuracyKm };
                setPosition(near);
                setFeedback('');
                if (!near.uncertain)
                    recommend(near.nearest, near);
            }, error => {
                if (token !== request.current)
                    return;
                setLocating(false);
                setFeedback(error.code === 1 ? (isometricMap ? 'Localização desativada. Escolha sua loja pelo nome ou toque nela no mapa.' : 'Localização desativada. Escolha sua loja pelo nome ou pela gravata no mapa.') : 'Não foi possível localizar você agora. Tente novamente ou toque em uma loja no mapa.');
            }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 120000 });
        }
        const near = position?.kind === 'near';
        const minutes = matrix && Math.max(1, Math.round(matrix.times[stores.indexOf(selected)] / 60));
        const distance = near && bhDistance(position, selected).toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
        const travelDetail = matrix
            ? 'Cerca de ' + minutes + ' min de carro' + (matrix.fastest === selected.id ? ' · Trajeto mais rápido até uma Jorlan' : '')
            : near ? distance + ' km em linha reta' + (!position.uncertain && position.nearest === selected.id ? ' · Loja mais próxima' : '') : '';
        const locationHint = feedback || (locating ? 'Aguardando a localização do navegador…' : near ? 'Selecione outra loja para comparar o trajeto.' : 'Compare o tempo de carro até cada loja em BH.');
        const directions = new URL('https://www.google.com/maps/dir/');
        directions.searchParams.set('api', '1');
        directions.searchParams.set('travelmode', 'driving');
        directions.searchParams.set('destination', selected.lat + ',' + selected.lon);
        if (position)
            directions.searchParams.set('origin', position.lat.toFixed(4) + ',' + position.lon.toFixed(4));
        function pinStyle(place) {
            let { x, y } = bhMapPoint(place, isometricMap);
            const n = circuit && circuit.nodes[bhLocations.findIndex(s => s.id === place.id)];
            if (n && atlas) {
                x -= n.nx * 25;
                y -= n.ny * 25;
                return { left: 100 * x / bhAtlas.width + '%', top: 100 * y / bhAtlas.height + '%', '--shop-width': (90 * atlas.width / bhAtlas.width) + 'px' };
            }
            return { left: 100 * x / bhAtlas.width + '%', top: 100 * y / bhAtlas.height + '%' };
        }
        return React.createElement("section", { id: "lojas", className: 'j-bh-stores' + (isometricMap ? ' j-bh-isometric' : ''), "data-map-paused": isometricMap && paused, "aria-labelledby": "j-bh-heading" },
            React.createElement("header", null,
                React.createElement("h2", { id: "j-bh-heading" },
                    "Vamos ver o ",
                    data.word,
                    " ",
                    React.createElement("strong", null, "de perto?")),
                React.createElement("p", null, "Encontre a Jorlan mais perto de voc\u00EA em Belo Horizonte.")),
            React.createElement("div", { className: "j-bh-panel" },
                React.createElement("div", { className: "j-bh-info" },
                    React.createElement(ChoicePill, { label: "Escolha a loja", options: stores, active: [selected.id], onChoose: choose }),
                    React.createElement("div", { className: "j-bh-detail", "aria-live": "polite", "aria-atomic": "true" },
                        React.createElement("h3", null, selected.name),
                        React.createElement("address", null,
                            React.createElement("strong", null, selected.bairro),
                            React.createElement("span", null, selected.street)),
                        travelDetail && React.createElement("p", { className: "j-bh-travel" }, travelDetail)),
                    React.createElement("div", { className: "j-bh-actions" },
                        React.createElement("a", { className: "j-bh-route", href: directions.href, target: "_blank", rel: "noopener noreferrer", "aria-label": 'Como chegar à ' + selected.name + ' pelo Google Maps (abre em nova aba)' },
                            React.createElement(StoreGlyph, { name: "directions" }),
                            React.createElement("span", null,
                                "Como chegar",
                                React.createElement("small", null, "Abrir no Google Maps"))),
                        React.createElement("button", { type: "button", className: "j-bh-whats", "aria-haspopup": "dialog", onClick: () => onContact({ ...contactContext(null, null, selected.name), phone: data.phone }), "aria-label": 'Consultar ' + selected.name + ' pelo WhatsApp' },
                            React.createElement("img", { src: data.base + 'assets/whatsapp.png', width: "20", height: "20", alt: "" }),
                            "WhatsApp")),
                    React.createElement("div", { className: "j-bh-location" },
                        React.createElement("button", { className: "j-bh-locate", type: "button", onClick: locate, disabled: locating, "aria-describedby": "j-location-note" },
                            React.createElement(StoreGlyph, { name: "locate" }),
                            locating ? 'Localizando…' : position ? 'Atualizar localização' : 'Usar minha localização'),
                        React.createElement("div", { className: "j-bh-location-copy" },
                            React.createElement("p", { id: "j-location-note", role: "status" }, locationHint),
                            React.createElement("details", null,
                                React.createElement("summary", null, "Como usamos sua localiza\u00E7\u00E3o"),
                                React.createElement("p", null, "Com sua permiss\u00E3o, enviamos sua posi\u00E7\u00E3o ao servi\u00E7o de rotas OSRM para estimar os trajetos perto de BH."))))),
                React.createElement("div", { className: "j-bh-map", role: "group", "aria-label": "Mapa das lojas de Belo Horizonte com anima\u00E7\u00E3o de entrega" },
                    React.createElement("div", { className: "j-bh-frame", ref: mapFrame },
                        React.createElement("div", { className: 'j-bh-atlas' + (circuit ? ' j-bh-deliveries' : ''), style: atlas },
                            isometricMap && React.createElement("img", { className: "j-bh-relief", src: mapAsset + 'quadras-em-relevo.webp?v=rede', width: "3000", height: "2600", loading: "lazy", alt: "" }),
                            React.createElement("picture", null,
                                React.createElement("source", { media: "(max-width: 720px)", srcSet: isometricMap ? mapAsset + 'avenidas-bh-mobile.svg' : data.base + 'assets/mapa-lojas-bh-mobile.webp' }),
                                React.createElement("img", { className: "j-bh-streets", src: isometricMap ? mapAsset + 'avenidas-bh.svg' : data.base + 'assets/mapa-lojas-bh.webp?v=2', width: isometricMap ? 3000 : 3600, height: isometricMap ? 2600 : 2160, loading: "lazy", alt: "" })),
                            circuit && atlas && React.createElement(StoreCircuit, { selectedId: selected.id, circuit: circuit, scale: atlas.width / bhAtlas.width, paused: paused }),
                            path && React.createElement("svg", { className: "j-bh-line", viewBox: '0 0 ' + bhAtlas.width + ' ' + bhAtlas.height, "aria-hidden": "true" },
                                React.createElement("polyline", { points: path })),
                            near && React.createElement("span", { className: "j-bh-origin", style: pinStyle(position) },
                                React.createElement("span", null, "Voc\u00EA est\u00E1 aqui")),
                            stores.map(s => React.createElement("button", { className: "j-bh-pin", key: s.id, style: pinStyle(s), "aria-pressed": s.id === selected.id, "aria-label": 'Selecionar ' + s.name + ' no mapa', onClick: () => choose(s.id) },
                                React.createElement("span", { className: "j-bh-pin-label" },
                                    isometricMap && React.createElement("img", { className: "j-bh-pin-logo", src: data.base + 'assets/jorlan.png', alt: "" }),
                                    React.createElement("span", null, s.label)),
                                isometricMap
                                    ? React.createElement("span", { className: "j-bh-building" }, !circuit && React.createElement("img", { className: "j-bh-showroom", src: mapAsset + 'loja.svg', alt: "", width: "130", height: "89" }))
                                    : React.createElement("span", { className: "j-bh-bowtie", "aria-hidden": "true" }),
                                circuit && React.createElement("span", { hidden: true, "aria-hidden": "true", className: 'j-bh-delivery-bubble' + (s.id === 'barao' ? ' is-left' : '') },
                                    React.createElement("span", { className: "j-bh-happy" },
                                        React.createElement("b", null, "+"),
                                        React.createElement("svg", { viewBox: "0 0 20 20", fill: "none" },
                                            React.createElement("circle", { cx: "10", cy: "10", r: "8.1", fill: "#ffdb85" }),
                                            React.createElement("path", { d: "M6.2 11.4q3.8 4.6 7.6 0", stroke: "#184b70", strokeWidth: "1.35", strokeLinecap: "round" }),
                                            React.createElement("circle", { cx: "7", cy: "8.3", r: ".95", fill: "#184b70" }),
                                            React.createElement("circle", { cx: "13", cy: "8.3", r: ".95", fill: "#184b70" }))),
                                    React.createElement("span", null)))))),
                    circuit && React.createElement("button", { type: "button", className: "j-bh-motion", "aria-label": paused ? 'Animar carrinhos' : 'Pausar carrinhos', title: paused ? 'Animar carrinhos' : 'Pausar carrinhos', onClick: () => setPaused(!paused) },
                        React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, paused ? React.createElement("path", { d: "m8 5 11 7-11 7z", fill: "currentColor" }) : React.createElement("path", { d: "M9 6v12m6-12v12", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round" }))),
                    React.createElement("small", { className: "j-bh-credit" },
                        React.createElement("a", { href: "https://dados.pbh.gov.br/dataset/trecho-logradouro-2", target: "_blank", rel: "noopener noreferrer" }, "Mapa \u00B7 PBH/Prodabel"),
                        (matrix || isometricMap) && React.createElement(React.Fragment, null,
                            " \u00B7 ",
                            React.createElement("a", { href: "https://www.openstreetmap.org/copyright", target: "_blank", rel: "noopener noreferrer" }, "\u00A9 OpenStreetMap"),
                            " \u00B7 ",
                            React.createElement("a", { href: "https://www.openstreetmap.org/fixthemap", target: "_blank", rel: "noopener noreferrer" }, "Corrigir mapa"))))));
    }
    const bhStores = bhLocations.flatMap(location => {
        const store = data.stores.find(s => s.name.toLocaleLowerCase('pt-BR').includes(location.label.toLocaleLowerCase('pt-BR')));
        return store ? [{ ...location, name: store.name, street: store.address.split(' - ')[0] }] : [];
    });
    function Stores({ onContact }) {
        if (data.widePreview && data.shortCity === 'BH' && bhStores.length)
            return React.createElement(BHStores, { stores: bhStores, onContact: onContact });
        return React.createElement("section", { id: "lojas", className: "j-section j-stores" },
            React.createElement("div", { className: "j-inner" },
                React.createElement("p", { className: "j-kicker" }, "Jorlan Chevrolet"),
                React.createElement("h2", null, storeTitle),
                React.createElement("div", { className: "j-cards" }, data.stores.map((s, i) => React.createElement("article", { className: "j-card", key: i },
                    React.createElement("h3", null, s.name),
                    React.createElement("address", null, s.address))))));
    }
    function Details() {
        return React.createElement(React.Fragment, null,
            React.createElement("section", { id: "quem-ja-comprou", className: "j-section j-ice" },
                React.createElement("div", { className: "j-inner" },
                    React.createElement("h2", null, "Quem j\u00E1 comprou"),
                    data.reviews.length ? React.createElement("div", { className: "j-cards" }, data.reviews.map((r, i) => React.createElement("figure", { className: "j-card j-quote", key: i },
                        React.createElement("blockquote", null,
                            "\u201C",
                            r.quote,
                            "\u201D"),
                        React.createElement("figcaption", null, r.name)))) : React.createElement("p", null, "Os depoimentos ser\u00E3o exibidos aqui."))),
            React.createElement("section", { id: "design-e-cores", className: "j-section" },
                React.createElement("div", { className: "j-inner j-design" },
                    React.createElement("div", null,
                        React.createElement("p", { className: "j-kicker" }, "Design e cores"),
                        React.createElement("h2", null, data.design),
                        !!data.colors.length && React.createElement("a", { className: "j-textlink", href: "#cores" },
                            "Escolher a cor do ",
                            model)),
                    data.front && React.createElement("img", { loading: "lazy", src: data.front, alt: model + ' em vista frontal', width: "780", height: "780" }))),
            React.createElement("section", { id: "diferenciais", className: "j-section j-ice" },
                React.createElement("div", { className: "j-inner" },
                    React.createElement("h2", null,
                        "Diferenciais do ",
                        model),
                    React.createElement("div", { className: "j-features" }, data.features.map((f, i) => React.createElement("div", { key: i },
                        React.createElement("small", null, f.type.toLocaleLowerCase('pt-BR')),
                        React.createElement("h3", null, f.name.toLocaleLowerCase('pt-BR'))))))),
            React.createElement(Stores, null));
    }
    function BadgeReview({ onContact }) {
        const labels = Object.keys(offerBadgeCatalog);
        const storageKey = 'jorlan.revisao-cupom.v2.';
        const [decisions, setDecisions] = useState(() => {
            const saved = { [ipvaCouponLabel]: 'Aprovado' };
            try {
                for (const label of labels) {
                    const status = localStorage.getItem(storageKey + label);
                    if (status === 'Aprovado' || status === 'Ajustar')
                        saved[label] = status;
                }
            }
            catch { }
            return saved;
        });
        const [index, setIndex] = useState(() => {
            const number = Number(new URLSearchParams(location.search).get('selo'));
            if (Number.isInteger(number) && number >= 1 && number <= labels.length)
                return number - 1;
            return Math.max(0, labels.findIndex(label => !decisions[label]));
        });
        const [notice, setNotice] = useState('');
        const label = labels[index];
        function decide(status) {
            const next = { ...decisions, [label]: status };
            setDecisions(next);
            try {
                localStorage.setItem(storageKey + label, status);
                setNotice(label + ' — ' + status + '.');
            }
            catch {
                setNotice('A decisão vale nesta aba. O navegador bloqueou o salvamento local.');
            }
            for (let offset = 1; offset < labels.length; offset++) {
                const pending = (index + offset) % labels.length;
                if (!next[labels[pending]]) {
                    setIndex(pending);
                    break;
                }
            }
        }
        const approved = Object.values(decisions).filter(status => status === 'Aprovado').length;
        const changed = Object.keys(decisions).length - approved;
        return React.createElement("main", { id: "conteudo", className: "j-badge-review" },
            React.createElement("h1", null, "Revis\u00E3o dos selos de oferta"),
            React.createElement("p", null,
                approved,
                " ",
                approved === 1 ? 'aprovado' : 'aprovados',
                " \u00B7 ",
                changed,
                " para ajustar \u00B7 ",
                labels.length - approved - changed,
                " ",
                labels.length - approved - changed === 1 ? 'pendente' : 'pendentes'),
            React.createElement("label", { htmlFor: "selo-revisao" },
                "Selo ",
                index + 1,
                " de ",
                labels.length),
            React.createElement("select", { id: "selo-revisao", value: index, onChange: e => setIndex(Number(e.target.value)) }, labels.map((name, i) => React.createElement("option", { key: name, value: i },
                i + 1,
                ". ",
                name,
                " \u2014 ",
                decisions[name] || 'Pendente'))),
            data.sampleOffer
                ? React.createElement(SampleOfferCard, { offer: data.sampleOffer, previewBadge: label, onContact: onContact })
                : React.createElement("article", { className: "j-offer-sample", "aria-label": "Amostra do selo" }, renderOfferBadge(label)),
            React.createElement("div", { className: "j-badge-decisions" },
                React.createElement("button", { type: "button", onClick: () => decide('Aprovado') }, "Aprovar selo"),
                React.createElement("button", { type: "button", onClick: () => decide('Ajustar') }, "Marcar para ajuste")),
            React.createElement("div", { className: "j-badge-browse" },
                React.createElement("button", { disabled: index === 0, onClick: () => setIndex(index - 1) }, "Anterior"),
                React.createElement("span", null, decisions[label] || 'Pendente'),
                React.createElement("button", { disabled: index === labels.length - 1, onClick: () => setIndex(index + 1) }, "Pr\u00F3ximo")),
            React.createElement("p", { role: "status" }, notice));
    }
    function BHFooter() {
        const privacy = useRef(null);
        return React.createElement("footer", { id: "rodape", className: "j-bh-footer" },
            React.createElement("img", { className: "j-bh-footer-logo", src: data.base + 'assets/jorlan.png', width: "370", height: "70", alt: "Jorlan Chevrolet" }),
            React.createElement("nav", { "aria-label": "Links do rodap\u00E9" },
                React.createElement("button", { type: "button", "aria-haspopup": "dialog", "aria-controls": "j-politica", onClick: () => {
                    privacy.current.showModal();
                    if (matchMedia('(max-width:600px)').matches) privacy.current.querySelector('article').scrollTop = 0;
                } }, "Privacidade"),
                React.createElement("a", { href: "#inicio" },
                    "Voltar ao topo",
                    React.createElement("span", { className: "j-bh-footer-up", "aria-hidden": "true" },
                        React.createElement("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" },
                            React.createElement("path", { d: "M8 12.5v-9m-4 4 4-4 4 4" }))))),
            React.createElement("dialog", { ref: privacy, id: "j-politica", className: "j-privacy", "aria-labelledby": "j-politica-titulo", onClose: () => { privacy.current.querySelector('article').scrollTop = 0; }, onClick: event => { if (event.target === privacy.current)
                    privacy.current.close(); } },
                React.createElement("div", { className: "j-privacy-panel" },
                    React.createElement("header", null,
                        React.createElement("h2", { id: "j-politica-titulo" }, "Pol\u00EDtica Corporativa de Privacidade"),
                        React.createElement("button", { type: "button", "aria-label": "Fechar pol\u00EDtica de privacidade", onClick: () => privacy.current.close() },
                            React.createElement("svg", { width: "18", height: "18", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", "aria-hidden": "true" },
                                React.createElement("path", { d: "m5 5 10 10M15 5 5 15" })))),
                    React.createElement("article", { tabIndex: 0, "aria-label": "Texto da pol\u00EDtica de privacidade", dangerouslySetInnerHTML: { __html: data.privacyPolicy } }))));
    }
    function App() {
        React.useLayoutEffect(() => {
          if (!data.previewHero || !data.widePreview) return;
          const line = document.querySelector('#inicio .j-diagonal');
          const bridge = document.querySelector('#ofertas .j-offer-bridge');
          if (!line || !bridge) return;
          const update = () => {
            const hero = line.getBoundingClientRect(), join = bridge.getBoundingClientRect();
            if (!hero.height || innerWidth < 900) return;
            const css = getComputedStyle(line);
            const entry = parseFloat(css.getPropertyValue('--j-diagonal-entry')) / 100;
            const exit = parseFloat(css.getPropertyValue('--j-diagonal-exit')) / 100;
            const gradient = (entry - exit) * hero.width / hero.height;
            const height = parseFloat(getComputedStyle(bridge,'::before').height);
            const top = join.top - 1;
            const start = hero.left + hero.width * exit - join.left - (top - hero.bottom) * gradient;
            bridge.style.setProperty('--j-bridge-start',start + 'px');
            bridge.style.setProperty('--j-bridge-end',(start - height * gradient) + 'px');
          };
          const resize = new ResizeObserver(update);
          resize.observe(line);
          resize.observe(bridge);
          window.addEventListener('resize',update);
          update();
          return () => {resize.disconnect(); window.removeEventListener('resize',update);};
        }, []);
        const [contact, setContact] = useState(false);
        const [hasComparison, setHasComparison] = useState(false);
        const comparisonRef = React.useCallback(node => setHasComparison(Boolean(node)), []);
        useEffect(() => {
            if (location.hash && !(data.widePreview && location.hash.startsWith('#oferta-')))
                requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }));
        }, []);
        const activeContact = contact && React.createElement(WhatsApp, { data: data, context: contact, onClose: () => setContact(false) });
        if (data.widePreview && new URLSearchParams(location.search).get('contatos') === 'galeria') {
            return React.createElement(ContactGallery, { data: data, context: contactContext(data.sampleOffers[0]) });
        }
        if (data.onlyBadges)
            return React.createElement(React.Fragment, null,
                React.createElement(BadgeReview, { onContact: setContact }),
                activeContact);
        if (data.onlyCard)
            return React.createElement("main", { id: "conteudo", className: "j-offer-review" },
                data.sampleOffer ? React.createElement(OfferEntrance, { replayable: true },
                    React.createElement(SampleOfferCard, { offer: data.sampleOffer, onContact: setContact })) : React.createElement("p", null, "O cadastro desta oferta n\u00E3o est\u00E1 dispon\u00EDvel."),
                activeContact);
        return React.createElement(React.Fragment, null,
            React.createElement(Navigation, { hasComparison: hasComparison }),
            React.createElement("main", { id: "conteudo" },
                React.createElement(Hero, { onContact: setContact }),
                React.createElement(Offers, { comparisonRef: data.widePreview ? comparisonRef : undefined, onContact: setContact }),
                data.widePreview ? React.createElement(React.Fragment, null,
                    data.onixMotion && React.createElement(OnixPhotoGallery, null),
                    React.createElement(OfferQuestions, { offers: data.sampleOffers }),
                    React.createElement(CustomerReviews, { reviews: data.reviews }),
                    data.stores.length > 0 && React.createElement(Stores, { onContact: setContact })) : React.createElement(Details, null)),
            data.widePreview && data.shortCity === 'BH' && React.createElement(BHFooter, null),
            data.widePreview && data.shortCity === 'BH' && data.phone && React.createElement(FloatingContact, { onOpen: setContact }),
            activeContact);
    }
    ReactDOM.createRoot(document.getElementById('jorlan-veiculos-app')).render(React.createElement(App, null));
})();
