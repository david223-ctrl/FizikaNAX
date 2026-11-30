document.addEventListener("DOMContentLoaded", () => {
    initNavbar();
    initScrollReveal();
    initHero3D();
    initConductor3D();
    initWaves();
    initOhmsLawCalculator();
    initInteractiveCircuit();
    initQuiz();
});

/* =========================================================
   1. ՆԱՎԻԳԱՑԻԱ ԵՎ MOBILE MENU
   ========================================================= */
function initNavbar() {
    const navbar = document.getElementById("navbar");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    window.addEventListener("scroll", () => {
        if (window.scrollY > 40) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });

    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("open");
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
        });
    });
}

/* =========================================================
   2. SCROLL ԱՆԻՄԱՑԻԱՆԵՐ (REVEAL)
   ========================================================= */
function initScrollReveal() {
    const reveals = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, { threshold: 0.12 });

    reveals.forEach(el => observer.observe(el));
}

/* =========================================================
   3. HERO 3D ԱՆԻՄԱՑԻԱ (THREE.JS ԷԼԵԿՏՐԱԿԱՆ ԴԱՇՏ ԵՎ ԿԱՅԾԵՐ)
   ========================================================= */
function initHero3D() {
    const canvas = document.getElementById("hero-3d-canvas");
    if (!canvas || typeof THREE === "undefined") return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 28;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Լուսավորություն
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x00d4ff, 2.5, 60);
    pointLight1.position.set(10, 10, 15);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xa855f7, 2.5, 60);
    pointLight2.position.set(-10, -10, 15);
    scene.add(pointLight2);

    // Կենտրոնական էներգետիկ միջուկ (TorusKnot)
    const coreGeo = new THREE.TorusKnotGeometry(5.5, 0.45, 140, 20);
    const coreMat = new THREE.MeshStandardMaterial({
        color: 0x00d4ff,
        emissive: 0x3b82f6,
        emissiveIntensity: 0.7,
        wireframe: true
    });
    const energyCore = new THREE.Mesh(coreGeo, coreMat);
    scene.add(energyCore);

    // Շարժվող 3D էլեկտրոնների ամպ
    const electronCount = 160;
    const electronGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const electrons = [];

    for (let i = 0; i < electronCount; i++) {
        const isBlue = i % 2 === 0;
        const mat = new THREE.MeshBasicMaterial({
            color: isBlue ? 0x00d4ff : 0xa855f7
        });
        const mesh = new THREE.Mesh(electronGeo, mat);

        const radius = 8 + Math.random() * 14;
        const angle = Math.random() * Math.PI * 2;
        const y = (Math.random() - 0.5) * 20;

        mesh.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        scene.add(mesh);

        electrons.push({
            mesh,
            radius,
            angle,
            speed: 0.008 + Math.random() * 0.018,
            ySpeed: (Math.random() - 0.5) * 0.03
        });
    }

    // Էլեկտրական կայծերի գծեր
    const sparkLines = [];
    for (let s = 0; s < 6; s++) {
        const points = [];
        for (let p = 0; p < 8; p++) {
            points.push(new THREE.Vector3(0, 0, 0));
        }
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const lineMat = new THREE.LineBasicMaterial({
            color: s % 2 === 0 ? 0x00d4ff : 0xd8b4fe,
            transparent: true,
            opacity: 0.75
        });
        const line = new THREE.Line(lineGeo, lineMat);
        scene.add(line);
        sparkLines.push(line);
    }

    function updateSparks() {
        sparkLines.forEach((line, idx) => {
            const positions = line.geometry.attributes.position.array;
            let x = (Math.random() - 0.5) * 4;
            let y = (Math.random() - 0.5) * 4;
            let z = (Math.random() - 0.5) * 4;
            const dirX = Math.cos(idx * 1.1) * 2.2;
            const dirY = Math.sin(idx * 1.1) * 2.2;

            for (let i = 0; i < 8; i++) {
                positions[i * 3] = x;
                positions[i * 3 + 1] = y;
                positions[i * 3 + 2] = z;
                x += dirX + (Math.random() - 0.5) * 1.8;
                y += dirY + (Math.random() - 0.5) * 1.8;
                z += (Math.random() - 0.5) * 1.8;
            }
            line.geometry.attributes.position.needsUpdate = true;
        });
    }

    let mouseX = 0, mouseY = 0;
    window.addEventListener("mousemove", (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 4;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 4;
    });

    let frame = 0;
    function animate() {
        requestAnimationFrame(animate);
        frame++;

        energyCore.rotation.x += 0.004;
        energyCore.rotation.y += 0.007;

        electrons.forEach(item => {
            item.angle += item.speed;
            item.mesh.position.x = Math.cos(item.angle) * item.radius;
            item.mesh.position.z = Math.sin(item.angle) * item.radius;
            item.mesh.position.y += item.ySpeed;
            if (Math.abs(item.mesh.position.y) > 11) item.ySpeed *= -1;
        });

        if (frame % 6 === 0) updateSparks();

        camera.position.x += (mouseX - camera.position.x) * 0.05;
        camera.position.y += (-mouseY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

/* =========================================================
   4. ԲԱԺԻՆ 3՝ ՀԱՂՈՐԴՉԻ ՆԵՐՍՈՒՄ ԷԼԵԿՏՐՈՆՆԵՐԻ 3D ՇԱՐԺՈՒՄ
   ========================================================= */
function initConductor3D() {
    const canvas = document.getElementById("conductor-3d-canvas");
    const toggleBtn = document.getElementById("toggleFieldBtn");
    const statusBadge = document.getElementById("conductorStatus");
    const explanation = document.getElementById("conductorExplanation");
    const minusPole = document.getElementById("minusPole");
    const plusPole = document.getElementById("plusPole");

    if (!canvas || typeof THREE === "undefined") return;

    let isFieldOn = false;

    const container = canvas.parentElement;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 18);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Հաղորդչի թափանցիկ գլան (Wireframe + Glass)
    const cylGeo = new THREE.CylinderGeometry(3.6, 3.6, 22, 32, 1, true);
    cylGeo.rotateZ(Math.PI / 2);
    const cylMat = new THREE.MeshBasicMaterial({
        color: 0x00d4ff,
        wireframe: true,
        transparent: true,
        opacity: 0.16
    });
    const conductorCylinder = new THREE.Mesh(cylGeo, cylMat);
    scene.add(conductorCylinder);

    // Ազատ էլեկտրոններ (կապույտ լուսավոր գնդիկներ)
    const electrons = [];
    const eGeo = new THREE.SphereGeometry(0.26, 16, 16);
    const eMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff });

    for (let i = 0; i < 65; i++) {
        const mesh = new THREE.Mesh(eGeo, eMat);
        const r = Math.random() * 2.9;
        const theta = Math.random() * Math.PI * 2;
        mesh.position.set(
            (Math.random() - 0.5) * 20,
            Math.cos(theta) * r,
            Math.sin(theta) * r
        );
        scene.add(mesh);

        electrons.push({
            mesh,
            vx: (Math.random() - 0.5) * 0.08,
            vy: (Math.random() - 0.5) * 0.08,
            vz: (Math.random() - 0.5) * 0.08
        });
    }

    toggleBtn.addEventListener("click", () => {
        isFieldOn = !isFieldOn;

        if (isFieldOn) {
            toggleBtn.textContent = "Անջատել Էլեկտրական Դաշտը ⏻";
            statusBadge.innerHTML = '<span class="dot green"></span> Լարումը միացված է (Ուղղորդված հոսանք)';
            minusPole.classList.add("active");
            plusPole.classList.add("active");
            cylMat.color.setHex(0xa855f7);
            cylMat.opacity = 0.28;
            explanation.innerHTML = `
                <p><strong>Ներկա վիճակ՝ Էլեկտրական հոսանքը հոսում է։</strong> Միացված լարումը ստեղծում է էլեկտրական դաշտ։ Բացասական լիցքավորված էլեկտրոնները վանվում են <strong>«−»</strong> բևեռից և ձգվում դեպի <strong>«+»</strong> բևեռ՝ կատարելով կարգավորված, ուղղորդված շարժում։</p>
            `;
        } else {
            toggleBtn.textContent = "Միացնել Էլեկտրական Դաշտը (Լարում) ⚡";
            statusBadge.innerHTML = '<span class="dot red"></span> Առանց լարման (Քաոսային շարժում)';
            minusPole.classList.remove("active");
            plusPole.classList.remove("active");
            cylMat.color.setHex(0x00d4ff);
            cylMat.opacity = 0.16;
            explanation.innerHTML = `
                <p><strong>Ներկա վիճակ՝ Անկանոն ջերմային շարժում.</strong> Երբ հաղորդչին միացված չէ հոսանքի աղբյուր, ազատ էլեկտրոնները շարժվում են քաոսային՝ տարբեր ուղղություններով։ Արդյունքում ընդհանուր հոսանքը հավասար է <strong>0</strong>-ի։</p>
            `;
        }
    });

    function animateConductor() {
        requestAnimationFrame(animateConductor);

        electrons.forEach(e => {
            if (isFieldOn) {
                // Ուղղորդված շարժում ձախից («−») դեպի աջ («+») + թեթև տատանում
                e.mesh.position.x += 0.16;
                e.mesh.position.y += Math.sin(Date.now() * 0.01 + e.mesh.position.x) * 0.015;
                if (e.mesh.position.x > 10.5) {
                    e.mesh.position.x = -10.5;
                }
            } else {
                // Քաոսային շարժում
                e.mesh.position.x += e.vx;
                e.mesh.position.y += e.vy;
                e.mesh.position.z += e.vz;

                if (Math.abs(e.mesh.position.x) > 10) e.vx *= -1;
                if (Math.hypot(e.mesh.position.y, e.mesh.position.z) > 3.0) {
                    e.vy *= -1;
                    e.vz *= -1;
                }
            }
        });

        renderer.render(scene, camera);
    }
    animateConductor();

    window.addEventListener("resize", () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

/* =========================================================
   5. ՀԱՍՏԱՏՈՒՆ (DC) ԵՎ ՓՈՓՈԽԱԿԱՆ (AC) ՀՈՍԱՆՔԻ ԳՐԱՖԻԿՆԵՐ
   ========================================================= */
function initWaves() {
    const dcCanvas = document.getElementById("dcWaveCanvas");
    const acCanvas = document.getElementById("acWaveCanvas");
    if (!dcCanvas || !acCanvas) return;

    const dcCtx = dcCanvas.getContext("2d");
    const acCtx = acCanvas.getContext("2d");
    let phase = 0;

    function drawGrid(ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1;
        // Առանցք
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
    }

    function animateWaves() {
        phase += 0.06;

        // DC Գրաֆիկ (Ուղիղ հաստատուն գիծ)
        drawGrid(dcCtx, dcCanvas.width, dcCanvas.height);
        dcCtx.strokeStyle = "#00d4ff";
        dcCtx.lineWidth = 3.5;
        dcCtx.shadowColor = "#00d4ff";
        dcCtx.shadowBlur = 10;
        dcCtx.beginPath();
        dcCtx.moveTo(10, 28);
        dcCtx.lineTo(dcCanvas.width - 10, 28);
        dcCtx.stroke();
        dcCtx.shadowBlur = 0;

        // AC Գրաֆիկ (Սինուսոիդ)
        drawGrid(acCtx, acCanvas.width, acCanvas.height);
        acCtx.strokeStyle = "#a855f7";
        acCtx.lineWidth = 3.5;
        acCtx.shadowColor = "#a855f7";
        acCtx.shadowBlur = 10;
        acCtx.beginPath();
        for (let x = 0; x < acCanvas.width; x++) {
            const y = acCanvas.height / 2 + Math.sin(x * 0.045 - phase) * 38;
            if (x === 0) acCtx.moveTo(x, y);
            else acCtx.lineTo(x, y);
        }
        acCtx.stroke();
        acCtx.shadowBlur = 0;

        requestAnimationFrame(animateWaves);
    }
    animateWaves();
}

/* =========================================================
   6. ՕՀՄԻ ՕՐԵՆՔԻ ԻՆՏԵՐԱԿՏԻՎ ՀԱՇՎԻՉ
   ========================================================= */
function initOhmsLawCalculator() {
    const vSlider = document.getElementById("voltageSlider");
    const rSlider = document.getElementById("resistanceSlider");
    const vVal = document.getElementById("voltageVal");
    const rVal = document.getElementById("resistanceVal");
    const iRes = document.getElementById("currentResult");
    const iBar = document.getElementById("currentBar");

    if (!vSlider || !rSlider) return;

    function updateOhm() {
        const U = parseFloat(vSlider.value);
        const R = parseFloat(rSlider.value);
        const I = U / R;

        vVal.textContent = `${U} Վ`;
        rVal.textContent = `${R} Օմ`;
        iRes.textContent = `${I.toFixed(2)} Ա`;

        const percent = Math.min((I / 30) * 100, 100);
        iBar.style.width = `${Math.max(percent, 3)}%`;
    }

    vSlider.addEventListener("input", updateOhm);
    rSlider.addEventListener("input", updateOhm);
    updateOhm();
}

/* =========================================================
   7. ԻՆՏԵՐԱԿՏԻՎ ԷԼԵԿՏՐԱԿԱՆ ՇՂԹԱ (ՄԱՐՏԿՈՑ, ԱՆՋԱՏԻՉ, ԼԱՄՊ)
   ========================================================= */
function initInteractiveCircuit() {
    const switchBtn = document.getElementById("switchBtn");
    const switchBtnText = document.getElementById("switchBtnText");
    const svgSwitch = document.getElementById("svgSwitch");
    const switchLever = document.getElementById("switchLever");
    const stateText = document.getElementById("circuitStateText");
    const bulbAura = document.getElementById("bulbAura");
    const bulbGlass = document.getElementById("bulbGlass");
    const bulbFilament = document.getElementById("bulbFilament");
    const wires = document.querySelectorAll(".wire");
    const electronsLayer = document.getElementById("electronsLayer");

    if (!switchBtn || !electronsLayer) return;

    let isClosed = false;

    // Շղթայի ուղին ըստ կոորդինատների (Մարտկոցի «−»-ից դեպի «+» կամ հակառակը)
    // Էլեկտրոնները շարժվում են բացասական բևեռից (ներքև՝ 140, 260) -> (140, 340) -> (660, 340) -> Լամպ -> (660, 80) -> Անջատիչ -> (140, 80) -> (140, 160) «+»
    const pathPoints = [
        { x: 140, y: 260 },
        { x: 140, y: 340 },
        { x: 660, y: 340 },
        { x: 660, y: 80 },
        { x: 140, y: 80 },
        { x: 140, y: 160 }
    ];

    // Հաշվում ենք հատվածների երկարությունները
    const segments = [];
    let totalLength = 0;
    for (let i = 0; i < pathPoints.length - 1; i++) {
        const dx = pathPoints[i + 1].x - pathPoints[i].x;
        const dy = pathPoints[i + 1].y - pathPoints[i].y;
        const len = Math.hypot(dx, dy);
        segments.push({ start: pathPoints[i], end: pathPoints[i + 1], len, accStart: totalLength });
        totalLength += len;
    }

    function getPointAtDistance(dist) {
        const d = dist % totalLength;
        for (const seg of segments) {
            if (d >= seg.accStart && d <= seg.accStart + seg.len) {
                const t = (d - seg.accStart) / seg.len;
                return {
                    x: seg.start.x + (seg.end.x - seg.start.x) * t,
                    y: seg.start.y + (seg.end.y - seg.start.y) * t
                };
            }
        }
        return pathPoints[0];
    }

    // Ստեղծում ենք 22 էլեկտրոն SVG-ի ներսում
    const electronNodes = [];
    const count = 22;
    for (let i = 0; i < count; i++) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("r", "5");
        circle.setAttribute("fill", "#38bdf8");
        circle.setAttribute("opacity", "0.35");
        electronsLayer.appendChild(circle);
        electronNodes.push({
            el: circle,
            dist: (totalLength / count) * i
        });
    }

    function toggleCircuit() {
        isClosed = !isClosed;

        if (isClosed) {
            switchLever.classList.add("closed");
            switchBtn.classList.add("on");
            switchBtnText.textContent = "Անջատել Անջատիչը";
            stateText.textContent = "Շղթան փակ է • Լամպը վառվում է ⚡";
            stateText.classList.add("active");

            wires.forEach(w => w.classList.add("energized"));
            bulbAura.setAttribute("opacity", "1");
            bulbGlass.setAttribute("fill", "#fef08a");
            bulbGlass.setAttribute("stroke", "#facc15");
            bulbFilament.setAttribute("stroke", "#ea580c");

            electronNodes.forEach(n => {
                n.el.setAttribute("opacity", "1");
                n.el.setAttribute("filter", "url(#neonGlow)");
            });
        } else {
            switchLever.classList.remove("closed");
            switchBtn.classList.remove("on");
            switchBtnText.textContent = "Միացնել Անջատիչը";
            stateText.textContent = "Շղթան բաց է (Հոսանք չկա)";
            stateText.classList.remove("active");

            wires.forEach(w => w.classList.remove("energized"));
            bulbAura.setAttribute("opacity", "0");
            bulbGlass.setAttribute("fill", "#1e293b");
            bulbGlass.setAttribute("stroke", "#64748b");
            bulbFilament.setAttribute("stroke", "#64748b");

            electronNodes.forEach(n => {
                n.el.setAttribute("opacity", "0.35");
                n.el.removeAttribute("filter");
            });
        }
    }

    switchBtn.addEventListener("click", toggleCircuit);
    svgSwitch.addEventListener("click", toggleCircuit);

    function animateElectrons() {
        electronNodes.forEach(node => {
            if (isClosed) {
                node.dist = (node.dist + 3.2) % totalLength;
            }
            const pos = getPointAtDistance(node.dist);
            node.el.setAttribute("cx", pos.x);
            node.el.setAttribute("cy", pos.y);
        });
        requestAnimationFrame(animateElectrons);
    }
    animateElectrons();
}

/* =========================================================
   8. ՀԱՅԵՐԵՆ ԻՆՏԵՐԱԿՏԻՎ ԹԵՍՏ (10 ՀԱՐՑ)
   ========================================================= */
function initQuiz() {
    const quizData = [
        {
            question: "1. Ի՞նչ է էլեկտրական հոսանքը։",
            options: [
                "Լիցքավորված մասնիկների կարգավորված, ուղղորդված շարժումը",
                "Մոլեկուլների քաոսային ջերմային շարժումը",
                "Մագնիսական սլաքի պտույտը Երկրի շուրջը",
                "Հաղորդչի զանգվածի փոփոխությունը տաքանալիս"
            ],
            correct: 0
        },
        {
            question: "2. Որո՞նք են մետաղներում էլեկտրական հոսանքի հիմնական լիցքակիրները։",
            options: [
                "Պրոտոնները",
                "Նեյտրոնները",
                "Ազատ էլեկտրոնները",
                "Չեզոք ատոմները"
            ],
            correct: 2
        },
        {
            question: "3. Ի՞նչ միավորով է չափվում հոսանքի ուժը (I)։",
            options: [
                "Վոլտ (Վ)",
                "Ամպեր (Ա)",
                "Օհմ (Օմ)",
                "Վատտ (Վտ)"
            ],
            correct: 1
        },
        {
            question: "4. Ո՞ր սարքով են չափում էլեկտրական լարումը (U)։",
            options: [
                "Ամպերմետրով",
                "Օհմմետրով",
                "Վոլտմետրով",
                "Բարոմետրով"
            ],
            correct: 2
        },
        {
            question: "5. Ո՞րն է Օհմի օրենքի ճիշտ բանաձևը շղթայի տեղամասի համար։",
            options: [
                "I = U · R",
                "I = R / U",
                "I = U / R",
                "U = I / R"
            ],
            correct: 2
        },
        {
            question: "6. Եթե լարումը 24 Վ է, իսկ դիմադրությունը՝ 6 Օմ, որքա՞ն կլինի հոսանքի ուժը։",
            options: [
                "4 Ա",
                "144 Ա",
                "0.25 Ա",
                "18 Ա"
            ],
            correct: 0
        },
        {
            question: "7. Ինչո՞վ է տարբերվում հաստատուն հոսանքը (DC) փոփոխական հոսանքից (AC)։",
            options: [
                "Հաստատուն հոսանքի ուժը և ուղղությունը չեն փոխվում",
                "Հաստատուն հոսանքը լինում է միայն բարձր լարման գծերում",
                "Փոփոխական հոսանքը ստացվում է միայն մարտկոցներից",
                "Տարբերություն չկա"
            ],
            correct: 0
        },
        {
            question: "8. Ի՞նչ կատարվում է էլեկտրական շղթայում, երբ անջատիչը բաց է (անջատված է)։",
            options: [
                "Լամպը ավելի պայծառ է վառվում",
                "Էլեկտրոնների ուղղորդված շարժումը դադարում է, և հոսանք չի հոսում",
                "Մարտկոցը լիցքավորվում է",
                "Լարումը դառնում է անվերջ մեծ"
            ],
            correct: 1
        },
        {
            question: "9. Ի՞նչ միավորով է չափվում էլեկտրական դիմադրությունը (R)։",
            options: [
                "Ամպեր (Ա)",
                "Վոլտ (Վ)",
                "Ջոուլ (Ջ)",
                "Օհմ (Օմ)"
            ],
            correct: 3
        },
        {
            question: "10. Էլեկտրական անվտանգության ո՞ր կանոնն է ճիշտ։",
            options: [
                "Կարելի է վնասված լարը բռնել թաց ձեռքով",
                "Արգելվում է դիպչել էլեկտրական սարքերին թաց ձեռքերով կամ մերկացած լարերին",
                "Կարելի է մետաղական առարկա մտցնել վարդակի մեջ",
                "Կտրված էլեկտրալարին կարելի է մոտենալ 1 մետրից մոտ"
            ],
            correct: 1
        }
    ];

    let currentIdx = 0;
    let score = 0;
    let answered = false;

    const qCounter = document.getElementById("questionCounter");
    const liveScore = document.getElementById("liveScore");
    const progressFill = document.getElementById("quizProgressFill");
    const qText = document.getElementById("questionText");
    const optionsContainer = document.getElementById("optionsContainer");
    const feedback = document.getElementById("quizFeedback");
    const nextBtn = document.getElementById("nextQuestionBtn");
    const quizContent = document.getElementById("quizContent");
    const resultScreen = document.getElementById("quizResultScreen");
    const finalScoreText = document.getElementById("finalScoreText");
    const resultTitle = document.getElementById("resultTitle");
    const resultMessage = document.getElementById("resultMessage");
    const restartBtn = document.getElementById("restartQuizBtn");

    function loadQuestion() {
        answered = false;
        feedback.textContent = "";
        nextBtn.style.display = "none";

        const item = quizData[currentIdx];
        qCounter.textContent = `Հարց ${currentIdx + 1} / ${quizData.length}`;
        liveScore.textContent = `Միավորներ՝ ${score}`;
        progressFill.style.width = `${((currentIdx + 1) / quizData.length) * 100}%`;
        qText.textContent = item.question;

        optionsContainer.innerHTML = "";
        item.options.forEach((optText, index) => {
            const btn = document.createElement("button");
            btn.className = "option-btn";
            btn.textContent = optText;
            btn.addEventListener("click", () => selectAnswer(index, btn));
            optionsContainer.appendChild(btn);
        });
    }

    function selectAnswer(selectedIndex, selectedBtn) {
        if (answered) return;
        answered = true;

        const correctIndex = quizData[currentIdx].correct;
        const allBtns = optionsContainer.querySelectorAll(".option-btn");

        allBtns.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === correctIndex) {
                btn.classList.add("correct");
            }
        });

        if (selectedIndex === correctIndex) {
            score++;
            liveScore.textContent = `Միավորներ՝ ${score}`;
            feedback.style.color = "#6ee7b7";
            feedback.textContent = "✔ Ճիշտ պատասխան է։";
        } else {
            selectedBtn.classList.add("wrong");
            feedback.style.color = "#fca5a5";
            feedback.textContent = "✖ Սխալ պատասխան։ Ճիշտ տարբերակը նշված է կանաչով։";
        }

        nextBtn.textContent = currentIdx === quizData.length - 1 ? "Տեսնել Արդյունքը 🏆" : "Հաջորդ Հարցը →";
        nextBtn.style.display = "inline-flex";
    }

    nextBtn.addEventListener("click", () => {
        currentIdx++;
        if (currentIdx < quizData.length) {
            loadQuestion();
        } else {
            showResults();
        }
    });

    function showResults() {
        quizContent.style.display = "none";
        resultScreen.style.display = "block";
        finalScoreText.textContent = `${score} / ${quizData.length}`;

        if (score >= 9) {
            resultTitle.textContent = "Գերազանց Արդյունք ⚡";
            resultMessage.textContent = "Դու փայլուն տիրապետում ես «Էլեկտրական հոսանք» թեմային։ Պատրաստ ես ցանկացած հարցման և լաբորատոր աշխատանքի։";
        } else if (score >= 6) {
            resultTitle.textContent = "Լավ Արդյունք 👍";
            resultMessage.textContent = "Դու լավ ես հասկացել հիմնական գաղափարները, բայց կարող ես ևս մեկ անգամ վերանայել բաժինները՝ 10/10 հավաքելու համար։";
        } else {
            resultTitle.textContent = "Կրկնելու Կարիք Կա 📚";
            resultMessage.textContent = "Խորհուրդ ենք տալիս նորից ուսումնասիրել կայքի բաժիններն ու ինտերակտիվ շղթան, ապա կրկին փորձել թեստը։";
        }
    }

    restartBtn.addEventListener("click", () => {
        currentIdx = 0;
        score = 0;
        resultScreen.style.display = "none";
        quizContent.style.display = "block";
        loadQuestion();
    });

    loadQuestion();
}