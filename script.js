(function() {
    const WIN_IMG = 'img/foto1.jpeg';
    const OTHERS = [
        'img/foto2.jpeg', 'img/foto3.jpeg', 'img/foto4.jpeg',
        'img/foto5.jpeg', 'img/foto6.jpeg', 'img/foto7.jpeg'
    ];
    
    let revealed = 0;
    let winTriggered = false;

    function init() {
        const grid = document.getElementById('mainGrid');
        const deck = [WIN_IMG, WIN_IMG, WIN_IMG, ...OTHERS].sort(() => Math.random() - 0.5);

        deck.forEach(src => {
            const wrap = document.createElement('div');
            wrap.className = 'box';
            wrap.innerHTML = `<img src="${src}"><canvas></canvas>`;
            grid.appendChild(wrap);
        });

        document.getElementById('btnStart').onclick = () => {
            document.getElementById('s-intro').classList.remove('active');
            document.getElementById('s-ticket').classList.add('active');
            //document.getElementById('folio').textContent = Math.floor(Math.random()*900000+100000);
            document.getElementById('folio').textContent = "26 01 26";
            document.querySelectorAll('canvas').forEach(setupScratch);
        };

        const b = document.getElementById('barcode');
        for(let i=0; i<40; i++) {
            const d = document.createElement('div');
            d.style.width = (Math.random()*1.5+1)+'px';
            b.appendChild(d);
        }
    }

    function setupScratch(cvs) {
        const ctx = cvs.getContext('2d');
        const parent = cvs.parentElement;
        
        // Ajuste de resolución para pantallas retina/celulares
        const dpr = window.devicePixelRatio || 1;
        cvs.width = parent.offsetWidth * dpr;
        cvs.height = parent.offsetHeight * dpr;
        ctx.scale(dpr, dpr);
        cvs.style.width = parent.offsetWidth + 'px';
        cvs.style.height = parent.offsetHeight + 'px';

        ctx.fillStyle = '#dcd0c0';
        ctx.fillRect(0,0,parent.offsetWidth, parent.offsetHeight);
        
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(parent.offsetWidth/2, parent.offsetHeight/2, 15, 0, Math.PI*2);
        ctx.stroke();

        let isRevealed = false;

        function scratch(e) {
            if(isRevealed) return;
            const r = cvs.getBoundingClientRect();
            const t = e.touches ? e.touches[0] : e;
            const x = t.clientX - r.left;
            const y = t.clientY - r.top;

            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 20, 0, Math.PI*2);
            ctx.fill();
            
            check(cvs);
        }

        function check(c) {
            const data = ctx.getImageData(0,0,c.width,c.height).data;
            let clear = 0;
            for(let i=3; i<data.length; i+=4) if(data[i] === 0) clear++;
            
            if(clear / (data.length/4) > 0.5) {
                isRevealed = true;
                c.style.transition = 'opacity 0.6s';
                c.style.opacity = '0';
                revealed++;
                checkWinCondition(c.parentElement.querySelector('img').src);
                checkFinal();
            }
        }

        // Eventos de Mouse
        cvs.addEventListener('mousemove', e => { if(e.buttons === 1) scratch(e); });
        cvs.addEventListener('mousedown', scratch);

        // Eventos de Toque (Mobile)
        cvs.addEventListener('touchmove', e => {
            e.preventDefault(); // Evita scroll
            scratch(e);
        }, {passive: false});
        
        cvs.addEventListener('touchstart', e => {
            e.preventDefault();
            scratch(e);
        }, {passive: false});
    }

    function checkWinCondition(src) {
        if(winTriggered) return;
        const revealedImgs = Array.from(document.querySelectorAll('.box img'))
            .filter(img => img.parentElement.querySelector('canvas').style.opacity === '0');
        
        const winPhotos = revealedImgs.filter(img => img.src.includes(WIN_IMG));
        
        if(winPhotos.length === 3) {
            winTriggered = true;
            const n = document.getElementById('win-notif');
            n.classList.add('show');
            setTimeout(() => n.classList.remove('show'), 3000);
        }
    }

    function checkFinal() {
        if(revealed === 9) {
            setTimeout(() => {
                document.getElementById('s-ticket').classList.remove('active');
                document.getElementById('s-win').classList.add('active');
            }, 1000);
        }
    }

    init();
})();