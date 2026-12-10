/* Projects page — category filtering */
(function(){
  document.addEventListener("DOMContentLoaded", function(){
    const buttons = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".project-card[data-category]");
    if(!buttons.length) return;

    buttons.forEach(function(btn){
      btn.addEventListener("click", function(){
        buttons.forEach(function(b){ b.classList.remove("active"); });
        btn.classList.add("active");
        const cat = btn.getAttribute("data-filter");

        cards.forEach(function(card){
          const matches = cat === "all" || card.getAttribute("data-category") === cat;
          if(matches){
            card.classList.remove("hidden");
            card.style.animation = "none";
            requestAnimationFrame(function(){ card.style.animation = ""; });
          }else{
            card.classList.add("hidden");
          }
        });
      });
    });
  });
})();
