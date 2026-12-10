/* Project Lab / Ideas page — full CRUD backed by localStorage */
(function(){
  const STORAGE_KEY = "dasun-ideas-v1";

  const DEFAULT_IDEAS = [
    { id:"idea-1", title:"Sri Lankan Cost of Living Data Analysis", category:"Data Science",
      description:"Explore how everyday costs have shifted across regions using public datasets.",
      why:"Want to practice real-world data cleaning on something close to home.",
      tools:"Python, Pandas, Matplotlib", priority:"Medium", status:"planning", favorite:false, example:true },
    { id:"idea-2", title:"Personal Finance Dashboard", category:"Data Science",
      description:"A simple dashboard to track income, spending habits and savings goals.",
      why:"Useful for myself first, then shareable as a learning project.",
      tools:"Python, Streamlit or Excel", priority:"Medium", status:"planning", favorite:false, example:true },
    { id:"idea-3", title:"Stock Market Data Visualization", category:"Data Science",
      description:"Pull historical price data and visualize trends for a handful of companies.",
      why:"Curious about finance and want hands-on charting practice.",
      tools:"Python, yfinance, Plotly", priority:"Low", status:"exploring", favorite:false, example:true },
    { id:"idea-4", title:"Banking Analytics", category:"Business",
      description:"A mock analysis of banking transaction patterns using sample/public data.",
      why:"Interested in how banks use data for decisions.",
      tools:"Python, SQL", priority:"Low", status:"planning", favorite:false, example:true },
    { id:"idea-5", title:"Customer Churn Prediction", category:"Data Science",
      description:"Build a simple classification model predicting which customers might leave.",
      why:"Classic beginner project to learn classification end-to-end.",
      tools:"Python, Scikit-learn", priority:"High", status:"exploring", favorite:false, example:true },
    { id:"idea-6", title:"Movie Recommendation System", category:"Programming",
      description:"A small recommender using a public movies dataset.",
      why:"Combines two interests: movies and building something technical.",
      tools:"Python, Pandas, Scikit-learn", priority:"Medium", status:"planning", favorite:false, example:true },
    { id:"idea-7", title:"Transportation Data Analysis", category:"Business",
      description:"Analyze public transport or logistics data relevant to Sri Lanka.",
      why:"Ties directly into my long-term transport and logistics business idea.",
      tools:"Python, Pandas, QGIS", priority:"High", status:"exploring", favorite:true, example:true },
    { id:"idea-8", title:"AI-powered Personal Assistant", category:"Technology",
      description:"A lightweight assistant that helps organize daily tasks and notes.",
      why:"Want to understand how AI tools are actually built.",
      tools:"Python, APIs", priority:"Medium", status:"planning", favorite:false, example:true },
    { id:"idea-9", title:"Website Traffic Analysis", category:"Data Science",
      description:"Study a sample analytics dataset to find patterns in visitor behaviour.",
      why:"Relevant to content creation and digital marketing interests.",
      tools:"Python, Google Analytics sample data", priority:"Low", status:"planning", favorite:false, example:true },
    { id:"idea-10", title:"Time-Series Forecasting", category:"Data Science",
      description:"Forecast a real-world series (e.g. prices or demand) over time.",
      why:"Want to go deeper than basic charts into actual forecasting models.",
      tools:"Python, Prophet or ARIMA", priority:"Medium", status:"planning", favorite:false, example:true }
  ];

  const CATEGORIES = ["All","Data Science","Programming","Technology","Business","Creative"];

  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(raw) return JSON.parse(raw);
    }catch(e){ /* ignore */ }
    save(DEFAULT_IDEAS);
    return DEFAULT_IDEAS.slice();
  }
  function save(ideas){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas)); }catch(e){ /* storage unavailable */ }
  }

  let ideas = [];
  let activeFilter = "All";
  let editingId = null;

  function uid(){ return "idea-" + Date.now() + "-" + Math.floor(Math.random()*1000); }

  function statusClass(status){
    return { planning:"planning", exploring:"exploring", "in-progress":"in-progress", completed:"completed" }[status] || "planning";
  }
  function statusLabel(status){
    return { planning:"Planning", exploring:"Exploring", "in-progress":"In Progress", completed:"Completed" }[status] || status;
  }

  function render(){
    const grid = document.getElementById("ideasGrid");
    if(!grid) return;
    grid.innerHTML = "";

    const filtered = activeFilter === "All" ? ideas : ideas.filter(function(i){ return i.category === activeFilter; });

    if(!filtered.length){
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-dim)">No ideas in this category yet — add one above.</p>';
      return;
    }

    filtered.forEach(function(idea){
      const card = document.createElement("div");
      card.className = "idea-card reveal in";
      card.innerHTML =
        '<div class="idea-top">' +
          '<span class="eyebrow" style="margin:0">' + idea.category + '</span>' +
          '<button class="fav-btn' + (idea.favorite ? ' active' : '') + '" data-fav="' + idea.id + '" aria-label="Toggle favourite">' + (idea.favorite ? "★" : "☆") + '</button>' +
        '</div>' +
        '<h3>' + escapeHtml(idea.title) + (idea.example ? ' <span class="badge" style="margin-left:6px;">Example idea</span>' : '') + '</h3>' +
        '<p style="font-size:.88rem;margin:0;">' + escapeHtml(idea.description) + '</p>' +
        '<p style="font-size:.8rem;margin:0;"><strong>Why: </strong>' + escapeHtml(idea.why || "") + '</p>' +
        '<p style="font-size:.8rem;margin:0;color:var(--text-dim)"><strong style="color:var(--text)">Tools: </strong>' + escapeHtml(idea.tools || "") + '</p>' +
        '<div class="idea-meta">' +
          '<span class="status-pill ' + statusClass(idea.status) + '">' + statusLabel(idea.status) + '</span>' +
          '<span class="status-pill">Priority: ' + escapeHtml(idea.priority) + '</span>' +
        '</div>' +
        '<div class="idea-actions">' +
          '<button data-edit="' + idea.id + '">Edit</button>' +
          '<button data-cycle="' + idea.id + '">Advance status</button>' +
          '<button data-delete="' + idea.id + '">Delete</button>' +
        '</div>';
      grid.appendChild(card);
    });
  }

  function escapeHtml(str){
    const d = document.createElement("div");
    d.textContent = str == null ? "" : str;
    return d.innerHTML;
  }

  function cycleStatus(status){
    const order = ["planning","exploring","in-progress","completed"];
    const idx = order.indexOf(status);
    return order[(idx + 1) % order.length];
  }

  function openModal(idea){
    const overlay = document.getElementById("ideaModalOverlay");
    if(!overlay) return;
    editingId = idea ? idea.id : null;
    document.getElementById("modalTitle").textContent = idea ? "Edit idea" : "Add a new idea";
    document.getElementById("ideaTitle").value = idea ? idea.title : "";
    document.getElementById("ideaCategory").value = idea ? idea.category : "Data Science";
    document.getElementById("ideaDescription").value = idea ? idea.description : "";
    document.getElementById("ideaWhy").value = idea ? idea.why : "";
    document.getElementById("ideaTools").value = idea ? idea.tools : "";
    document.getElementById("ideaPriority").value = idea ? idea.priority : "Medium";
    document.getElementById("ideaStatus").value = idea ? idea.status : "planning";
    overlay.classList.add("open");
  }
  function closeModal(){
    const overlay = document.getElementById("ideaModalOverlay");
    if(overlay) overlay.classList.remove("open");
    editingId = null;
  }

  document.addEventListener("DOMContentLoaded", function(){
    ideas = load();
    render();

    /* filter pills */
    const filterBar = document.getElementById("ideaFilterBar");
    if(filterBar){
      CATEGORIES.forEach(function(cat, i){
        const btn = document.createElement("button");
        btn.className = "filter-btn" + (i === 0 ? " active" : "");
        btn.textContent = cat;
        btn.addEventListener("click", function(){
          filterBar.querySelectorAll(".filter-btn").forEach(function(b){ b.classList.remove("active"); });
          btn.classList.add("active");
          activeFilter = cat;
          render();
        });
        filterBar.appendChild(btn);
      });
    }

    /* add button */
    const addBtn = document.getElementById("addIdeaBtn");
    if(addBtn) addBtn.addEventListener("click", function(){ openModal(null); });

    const closeBtn = document.getElementById("closeModalBtn");
    if(closeBtn) closeBtn.addEventListener("click", closeModal);
    const overlay = document.getElementById("ideaModalOverlay");
    if(overlay) overlay.addEventListener("click", function(e){ if(e.target === overlay) closeModal(); });

    /* form submit */
    const form = document.getElementById("ideaForm");
    if(form) form.addEventListener("submit", function(e){
      e.preventDefault();
      const data = {
        title: document.getElementById("ideaTitle").value.trim(),
        category: document.getElementById("ideaCategory").value,
        description: document.getElementById("ideaDescription").value.trim(),
        why: document.getElementById("ideaWhy").value.trim(),
        tools: document.getElementById("ideaTools").value.trim(),
        priority: document.getElementById("ideaPriority").value,
        status: document.getElementById("ideaStatus").value
      };
      if(!data.title) return;

      if(editingId){
        ideas = ideas.map(function(i){ return i.id === editingId ? Object.assign({}, i, data) : i; });
      }else{
        data.id = uid();
        data.favorite = false;
        data.example = false;
        ideas.push(data);
      }
      save(ideas);
      render();
      closeModal();
    });

    /* delegated grid actions */
    const grid = document.getElementById("ideasGrid");
    if(grid) grid.addEventListener("click", function(e){
      const favId = e.target.getAttribute("data-fav");
      const editId = e.target.getAttribute("data-edit");
      const delId = e.target.getAttribute("data-delete");
      const cycleId = e.target.getAttribute("data-cycle");

      if(favId){
        ideas = ideas.map(function(i){ return i.id === favId ? Object.assign({}, i, { favorite: !i.favorite }) : i; });
        save(ideas); render();
      }
      if(editId){
        const idea = ideas.find(function(i){ return i.id === editId; });
        if(idea) openModal(idea);
      }
      if(delId){
        if(confirm("Delete this idea? This can't be undone.")){
          ideas = ideas.filter(function(i){ return i.id !== delId; });
          save(ideas); render();
        }
      }
      if(cycleId){
        ideas = ideas.map(function(i){ return i.id === cycleId ? Object.assign({}, i, { status: cycleStatus(i.status) }) : i; });
        save(ideas); render();
      }
    });
  });
})();
