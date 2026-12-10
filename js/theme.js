/* Theme toggle — persisted in localStorage */
(function(){
  const STORAGE_KEY = "dasun-theme";
  const root = document.documentElement;

  function applyTheme(theme){
    root.setAttribute("data-theme", theme);
    try{ localStorage.setItem(STORAGE_KEY, theme); }catch(e){ /* storage unavailable */ }
  }

  function getPreferred(){
    try{
      const saved = localStorage.getItem(STORAGE_KEY);
      if(saved) return saved;
    }catch(e){}
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  // Apply immediately to avoid flash
  applyTheme(getPreferred());

  document.addEventListener("DOMContentLoaded", function(){
    document.querySelectorAll("[data-theme-toggle]").forEach(function(btn){
      btn.addEventListener("click", function(){
        const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
        applyTheme(current === "light" ? "dark" : "light");
      });
    });
  });
})();
