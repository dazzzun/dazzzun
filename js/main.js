/* Shared site behaviour: nav, scroll reveal, header shadow, hero title split,
   mobile menu, magnetic buttons, back-to-top, hero word reveal */
(function(){
  document.addEventListener("DOMContentLoaded", function(){

    /* mark body for page-enter animation */
    document.body.classList.add("page-enter");

    /* ---- active nav link ---- */
    const path = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a, .mobile-menu a").forEach(function(a){
      const href = a.getAttribute("href");
      if(href === path || (path === "" && href === "index.html")){
        a.classList.add("active");
      }
    });

    /* ---- header scroll state ---- */
    const header = document.querySelector(".site-header");
    function onScroll(){
      if(!header) return;
      header.classList.toggle("scrolled", window.scrollY > 10);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive:true });

    /* ---- mobile menu ---- */
    const hamburger = document.querySelector(".hamburger");
    const mobileMenu = document.querySelector(".mobile-menu");
    if(hamburger && mobileMenu){
      hamburger.addEventListener("click", function(){
        hamburger.classList.toggle("open");
        mobileMenu.classList.toggle("open");
        document.body.style.overflow = mobileMenu.classList.contains("open") ? "hidden" : "";
      });
      mobileMenu.querySelectorAll("a").forEach(function(a){
        a.addEventListener("click", function(){
          hamburger.classList.remove("open");
          mobileMenu.classList.remove("open");
          document.body.style.overflow = "";
        });
      });
    }

    /* ---- scroll reveal via IntersectionObserver ---- */
    const reveals = document.querySelectorAll(".reveal, .reveal-stagger");
    if("IntersectionObserver" in window && reveals.length){
      const io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold:0.18 });
      reveals.forEach(function(el){ io.observe(el); });
    }else{
      reveals.forEach(function(el){ el.classList.add("in"); });
    }

    /* ---- hero title word-splitting + reveal ---- */
    document.querySelectorAll(".hero-title[data-split]").forEach(function(title){
      const text = title.textContent.trim();
      title.innerHTML = text.split(" ").map(function(word){
        return '<span class="word"><span>' + word + '</span></span>';
      }).join(" ");
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ title.classList.add("in"); });
      });
    });

    /* ---- magnetic buttons (desktop only, subtle) ---- */
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(canHover && !prefersReduced){
      document.querySelectorAll(".magnetic").forEach(function(el){
        el.addEventListener("mousemove", function(e){
          const r = el.getBoundingClientRect();
          const x = e.clientX - r.left - r.width/2;
          const y = e.clientY - r.top - r.height/2;
          el.style.transform = "translate(" + (x*0.18) + "px," + (y*0.3) + "px)";
        });
        el.addEventListener("mouseleave", function(){ el.style.transform = ""; });
      });
    }

    /* ---- back to top ---- */
    document.querySelectorAll("[data-to-top]").forEach(function(btn){
      btn.addEventListener("click", function(){
        window.scrollTo({ top:0, behavior: prefersReduced ? "auto" : "smooth" });
      });
    });

    /* ---- current year in footer ---- */
    document.querySelectorAll("[data-year]").forEach(function(el){
      el.textContent = new Date().getFullYear();
    });

  });
})();
