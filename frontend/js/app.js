const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const initialResearch = [{id:1,title:"Почему происходят извержения вулканов?",subject:"География",description:"Разобраться, как магма и газы приводят к извержению вулкана.",status:"active",progress:72,updated:"Сегодня",conclusion:""}];
const initialSources = [
 {id:1,title:"Как устроены вулканы",url:"https://example.com/volcanoes",type:"Образовательный материал",checked:true,author:"Учебный материал",date:"Не указана"},
 {id:2,title:"Движение литосферных плит",url:"https://example.com/tectonics",type:"Научно-популярная статья",checked:false,author:"Не указан",date:"Не указана"}
];
let researches = [];
let sources = load("silis_sources", initialSources);
let currentPage="home";
function load(key, fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}}
function save(){localStorage.setItem("silis_research",JSON.stringify(researches));localStorage.setItem("silis_sources",JSON.stringify(sources));renderAll()}
function toast(message){const el=document.createElement("div");el.className="toast";el.textContent="✓  "+message;$("#toastContainer").append(el);setTimeout(()=>el.remove(),2800)}
function navigate(page){currentPage=page;$$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${page}`));$$("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));window.scrollTo({top:0,behavior:"smooth"});renderAll()}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
function openModal(content){$("#modalContent").innerHTML=content;$("#modalBackdrop").classList.add("open")}
function closeModal(){$("#modalBackdrop").classList.remove("open")}
$("#modalClose").onclick=closeModal;$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
function createResearchModal() {
    openModal(`
        <h2 id="modalTitle">Создать исследование</h2>
        <p>Сформулируй тему — дальше разберём её по этапам.</p>

        <form class="modal-form" id="createResearchForm">
            <label>
                Название исследования
                <input
                    name="title"
                    required
                    maxlength="100"
                    placeholder="Например, почему происходят извержения вулканов?"
                >
            </label>

            <label>
                Предмет (необязательно)
                <select name="subject">
                    <option value="">Не выбран</option>
                    <option>История</option>
                    <option>География</option>
                    <option>Биология</option>
                    <option>Физика</option>
                    <option>Информатика</option>
                    <option>Обществознание</option>
                    <option>Другое</option>
                </select>
            </label>

            <label>
                Что ты уже знаешь? (необязательно)
                <textarea
                    name="description"
                    rows="3"
                    placeholder="Запиши свои первоначальные мысли..."
                ></textarea>
            </label>

            <div class="modal-actions">
                <button
                    type="button"
                    class="button button-secondary"
                    id="cancelModal"
                >
                    Отмена
                </button>

                <button class="button button-primary" type="submit">
                    Создать
                </button>
            </div>
        </form>
    `);

    $("#cancelModal").onclick = closeModal;

    $("#createResearchForm").onsubmit = async (e) => {
        e.preventDefault();

        const form = new FormData(e.target);
        const submitButton = e.target.querySelector(
            'button[type="submit"]'
        );

        const data = {
            title: form.get("title").trim(),
            subject: form.get("subject"),
            description: form.get("description").trim()
        };

        submitButton.disabled = true;
        submitButton.textContent = "Создание...";

        try {
            const response = await fetch("/api/researches", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(JSON.stringify(error.detail));
            }

            // Обновляем список из базы данных
            await loadResearchesFromApi();

            closeModal();
            navigate("research");

            toast("Исследование создано");

        } catch (error) {
            console.error("Ошибка создания исследования:", error);

            toast("Не удалось создать исследование");

            submitButton.disabled = false;
            submitButton.textContent = "Создать";
        }
    };
}
$("#heroCreate").onclick=$("#quickCreate").onclick=$("#researchCreate").onclick=createResearchModal;
function addSourceModal() {
    if (!researches.length) {
        toast("Сначала создай исследование");
        return;
    }

    const researchOptions = researches.map(r => `
        <option value="${r.id}">
            ${esc(r.title)}
        </option>
    `).join("");

    openModal(`
        <h2>Добавить источник</h2>
        <p>Сохрани материал, который используешь в исследовании.</p>

        <form class="modal-form" id="addSourceForm">

            <label>
                Исследование
                <select name="research_id" required>
                    ${researchOptions}
                </select>
            </label>

            <label>
                Название материала
                <input name="title" required placeholder="Название статьи или страницы">
            </label>

            <label>
                Ссылка
                <input name="url" type="url" required placeholder="https://...">
            </label>

            <label>
                Тип источника
                <select name="type">
                    <option>Статья</option>
                    <option>Образовательный материал</option>
                    <option>Научная публикация</option>
                    <option>Книга</option>
                    <option>Видео</option>
                    <option>Другое</option>
                </select>
            </label>

            <div class="modal-actions">
                <button type="button" class="button button-secondary" id="cancelModal">
                    Отмена
                </button>

                <button class="button button-primary" type="submit">
                    Добавить
                </button>
            </div>
        </form>
    `);

    $("#cancelModal").onclick = closeModal;

    $("#addSourceForm").onsubmit = async (e) => {
        e.preventDefault();

        const form = new FormData(e.target);

        const data = {
            research_id: Number(form.get("research_id")),
            title: form.get("title").trim(),
            url: form.get("url").trim(),
            source_type: form.get("type")
        };

        const button = e.target.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = "Добавление...";

        try {
            const response = await fetch("/api/sources", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(JSON.stringify(error.detail));
            }

            await loadSourcesFromApi();

            closeModal();
            toast("Источник добавлен");

        } catch (error) {
            console.error("Ошибка добавления источника:", error);
            toast("Не удалось добавить источник");

            button.disabled = false;
            button.textContent = "Добавить";
        }
    };
}
$("#addSourceBtn").onclick=addSourceModal;
function renderRecent(){const host=$("#recentList");const r=researches[0];host.innerHTML=r?`<div class="recent-item"><div class="volcano-thumb">🌋</div><div><strong>${esc(r.title)}</strong><small>${esc(r.subject||"Без предмета")} · ${r.status==="done"?"Завершено":"В процессе"}</small></div><span class="item-arrow">›</span></div>`:`<div class="empty-state">Пока нет исследований</div>`}
function renderResearch(){const q=($("#researchSearch")?.value||"").toLowerCase();const filter=$("#researchFilter")?.value||"all";const list=researches.filter(r=>(r.title+" "+r.subject).toLowerCase().includes(q)&&(filter==="all"||(filter==="done"?r.status==="done":r.status!=="done")));$("#researchGrid").innerHTML=list.length?list.map(r=>`<article class="research-card" data-id="${r.id}"><div class="card-meta"><span>${esc(r.subject||"Предмет не выбран")}</span><span class="status ${r.status==="done"?"done":""}">${r.status==="done"?"Завершено":"В процессе"}</span></div><h3>${esc(r.title)}</h3><p>${esc(r.description||"Исследование по алгоритму Силис: постановка задачи, поиск, проверка и собственный вывод.")}</p><div class="mini-progress"><span style="width:${r.progress}%"></span></div><div class="card-meta"><span>${r.updated}</span><b>${r.progress}%</b></div></article>`).join(""):`<div class="empty-state"><b>Ничего не найдено</b>Создай новое исследование или измени запрос.</div>`;$$(".research-card").forEach(card=>card.onclick=()=>openResearch(card.dataset.id))}
function openResearch(id) {
    const r = researches.find(x => x.id == id);
    if (!r) return;
    const researchSources = sources.filter(
    s => Number(s.research_id) === Number(r.id)
);

    openModal(`
    <h2>${esc(r.title)}</h2>

    <p>
        ${esc(r.subject || "Предмет не выбран")}
        ·
        ${r.status === "done" ? "Завершено" : "В процессе"}
    </p>

    <div class="research-sources">
        <h3>Источники этого исследования</h3>

        ${
            researchSources.length
                ? researchSources.map(s => `
                    <div class="source-row">
                        <div class="source-info">
                            <strong>${esc(s.title)}</strong>
                            <small>${esc(s.source_type)}</small>
                        </div>

                        <a
                            href="${esc(s.url)}"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Открыть ↗
                        </a>
                    </div>
                `).join("")
                : "<p>У этого исследования пока нет источников.</p>"
        }
    </div>

        <div class="modal-form">
            <label>
                Твой первоначальный вопрос
                <textarea id="editDescription" rows="3">${esc(r.description || "")}</textarea>
            </label>

            <label>
                Собственный вывод
                <textarea id="editConclusion" rows="4">${esc(r.conclusion || "")}</textarea>
            </label>

            <label>
                Прогресс
                <input id="editProgress" type="range" min="0" max="100" value="${r.progress}">
                <span id="rangeValue">${r.progress}%</span>
            </label>

            <div class="modal-actions">
                <button class="button button-secondary" id="deleteResearch">Удалить</button>
                <button class="button button-primary" id="saveResearch">Сохранить</button>
            </div>
        </div>
    `);

    $("#editProgress").oninput = e => {
        $("#rangeValue").textContent = e.target.value + "%";
    };

    $("#saveResearch").onclick = async () => {
        const progress = Number($("#editProgress").value);

        const data = {
            title: r.title,
            subject: r.subject || "",
            description: $("#editDescription").value,
            conclusion: $("#editConclusion").value,
            progress: progress,
            status: progress === 100 ? "done" : "active"
        };

        const button = $("#saveResearch");
        button.disabled = true;
        button.textContent = "Сохранение...";

        try {
            const response = await fetch(`/api/researches/${r.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            await loadResearchesFromApi();

            closeModal();
            toast("Исследование сохранено");

        } catch (error) {
            console.error("Ошибка сохранения:", error);
            toast("Не удалось сохранить исследование");

            button.disabled = false;
            button.textContent = "Сохранить";
        }
    };

    $("#deleteResearch").onclick = async () => {
    const button = $("#deleteResearch");

    if (!confirm("Ты действительно хочешь удалить это исследование?")) {
        return;
    }

    button.disabled = true;
    button.textContent = "Удаление...";

    try {
        const response = await fetch(`/api/researches/${r.id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        await loadResearchesFromApi();
        await loadSourcesFromApi();

        closeModal();
        toast("Исследование удалено");

    } catch (error) {
        console.error("Ошибка удаления:", error);
        toast("Не удалось удалить исследование");

        button.disabled = false;
        button.textContent = "Удалить";
    }
};
}
function renderSources() {
    const q = ($("#sourceSearch")?.value || "").toLowerCase();
    const filter = $("#sourceFilter")?.value || "all";

    const list = sources.filter(s =>
        (s.title + " " + s.url).toLowerCase().includes(q) &&
        (
            filter === "all" ||
            (filter === "checked" ? s.checked : !s.checked)
        )
    );

    $("#sourceList").innerHTML = list.length
        ? list.map(s => `
            <div class="source-row">
                <div class="source-symbol">▤</div>

                <div class="source-info">
                    <strong>${esc(s.title)}</strong>
                    <small>${esc(s.source_type)} · ${esc(s.url)}</small>
                </div>

                <button
                    class="check-pill ${s.checked ? "" : "unchecked"}"
                    data-check="${s.id}"
                >
                    ${s.checked ? "✓ Проверен" : "Проверить"}
                </button>

                <button
                    class="button button-secondary"
                    data-delete-source="${s.id}"
                >
                    Удалить
                </button>
            </div>
        `).join("")
        : `
            <div class="empty-state">
                <b>Источников пока нет</b>
                Добавь ссылку на материал, который изучаешь.
            </div>
        `;

    // Проверка источника
    $$("[data-check]").forEach(button => {
        button.onclick = async () => {
            const source = sources.find(
                s => s.id == button.dataset.check
            );

            if (!source) return;

            const newStatus = !source.checked;

            try {
                const response = await fetch(
                    `/api/sources/${source.id}`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            checked: newStatus
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const updatedSource = await response.json();
                Object.assign(source, updatedSource);

                renderSources();
                renderProgress();

                toast(
                    source.checked
                        ? "Источник отмечен как проверенный"
                        : "Статус проверки изменён"
                );

            } catch (error) {
                console.error("Ошибка обновления источника:", error);
                toast("Не удалось изменить статус источника");
            }
        };
    });

    // Удаление источника
    $$("[data-delete-source]").forEach(button => {
        button.onclick = async () => {
            const sourceId = button.dataset.deleteSource;

            if (!confirm("Удалить этот источник?")) return;

            button.disabled = true;
            button.textContent = "Удаление...";

            try {
                const response = await fetch(
                    `/api/sources/${sourceId}`,
                    { method: "DELETE" }
                );

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                await loadSourcesFromApi();

                toast("Источник удалён");

            } catch (error) {
                console.error("Ошибка удаления источника:", error);
                toast("Не удалось удалить источник");

                button.disabled = false;
                button.textContent = "Удалить";
            }
        };
    });
}
function renderProgress(){const done=sources.filter(s=>s.checked).length;$("#statResearch").textContent=researches.length;$("#statSources").textContent=sources.length;$("#statChecked").textContent=done;const avg=researches.length?Math.round(researches.reduce((a,r)=>a+r.progress,0)/researches.length):0;$("#progressNumber").textContent=avg+"%";$("#progressBar").style.width=avg+"%";const stages=["Постановка задачи","Самостоятельный поиск","Помощь ИИ","Проверка источников","Собственный вывод"];$("#stageProgressList").innerHTML=stages.map((s,i)=>{const v=researches.length?Math.min(100,Math.max(0,Math.round((avg-(i*12))/Math.max(1,100-i*12)*100))):0;return `<div class="progress-row"><strong>${i+1}</strong><span>${s}<div class="mini-progress"><span style="width:${v}%"></span></div></span><b>${v}%</b></div>`}).join("");$("#achFirst").textContent=researches.length?"Выполнено":"Не начато";$("#achSources").textContent=sources.length>=2?"Выполнено":"В процессе";$("#achCheck").textContent=done?"Выполнено":"В процессе";$("#achConclusion").textContent=researches.some(r=>r.conclusion.trim())?"Выполнено":"В процессе"}
function renderAll(){renderRecent();renderResearch();renderSources();renderProgress()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("#researchSearch").addEventListener("input",renderResearch);$("#researchFilter").addEventListener("change",renderResearch);$("#sourceSearch").addEventListener("input",renderSources);$("#sourceFilter").addEventListener("change",renderSources);
$("#showStages").onclick=()=>openModal(`<h2>Пять этапов исследования</h2><p>Проходи их последовательно, чтобы не подменять самостоятельную работу готовым ответом.</p><div class="modal-form">${["Определи задачу — сформулируй вопрос и запиши, что уже знаешь.","Найди информацию — используй несколько подходящих источников.","Обратись к ИИ — попроси объяснение или наводящий вопрос.","Проверь источники — оцени автора, дату, доказательства и сравни сведения.","Сделай вывод — сформулируй результат своими словами."].map((x,i)=>`<div class="note-rule"><b>${i+1}. ${x.split(" — ")[0]}</b><span>${x.split(" — ")[1]}</span></div>`).join("")}</div>`);$("#globalSearchBtn").onclick=()=>{navigate("research");$("#researchSearch").focus()};$("#notificationsBtn").onclick=()=>toast("Пока новых уведомлений нет");
$("#chatForm").onsubmit=e=>{e.preventDefault();sendChat($("#chatInput").value)};$$(".suggestions button").forEach(b=>b.onclick=()=>sendChat(b.textContent));
function sendChat(text){text=text.trim();if(!text)return;const box=$("#chatMessages");box.insertAdjacentHTML("beforeend",`<div class="bubble user">${esc(text)}</div>`);$("#chatInput").value="";const lower=text.toLowerCase();let answer="Давай разберём это по шагам. Что ты уже знаешь по этой теме? Попробуй сформулировать свою версию — я помогу её уточнить.";if(lower.includes("источник")||lower.includes("достовер"))answer="Проверь пять вещей: кто автор, когда опубликован материал, на какие доказательства он опирается, какова цель публикации и подтверждают ли сведения другие независимые источники. Какой из этих пунктов ты можешь проверить первым?";else if(lower.includes("запрос")||lower.includes("поиск"))answer="Хороший поисковый запрос содержит конкретный объект и аспект вопроса. Попробуй выделить 2–3 ключевых слова из своей темы. Что именно ты хочешь выяснить?";else if(lower.includes("объясни")||lower.includes("понят"))answer="Конечно. Напиши само понятие и укажи, какая его часть непонятна. Я объясню простыми словами, а затем задам короткий вопрос, чтобы проверить понимание.";setTimeout(()=>{box.insertAdjacentHTML("beforeend",`<div class="bubble assistant">${esc(answer)}</div>`);box.scrollTop=box.scrollHeight},350);box.scrollTop=box.scrollHeight}
$("#clearData").onclick=()=>{if(confirm("Удалить все созданные в этом браузере исследования и источники?")){localStorage.removeItem("silis_research");localStorage.removeItem("silis_sources");researches=initialResearch;sources=initialSources;renderAll();toast("Демоданные сброшены")}};
async function loadResearchesFromApi() {
    try {
        const response = await fetch("/api/researches");

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        researches = await response.json();

        researches = researches.map(r => ({
            ...r,
            updated: r.updated_at
                ? new Date(r.updated_at).toLocaleDateString("ru-RU")
                : ""
        }));

        renderAll();

        console.log("Исследования загружены из API:", researches);

    } catch (error) {
        console.error("Ошибка загрузки исследований:", error);
        toast("Не удалось загрузить исследования");
        renderAll();
    }
}
async function loadSourcesFromApi() {
    try {
        const response = await fetch("/api/sources");

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        sources = await response.json();

        renderSources();
        renderProgress();

        console.log("Источники загружены из API:", sources);

    } catch (error) {
        console.error("Ошибка загрузки источников:", error);
        toast("Не удалось загрузить источники");
    }
}

loadResearchesFromApi();
loadSourcesFromApi();