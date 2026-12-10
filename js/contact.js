/* Contact form — front-end validation only (no backend configured) */
(function(){
  document.addEventListener("DOMContentLoaded", function(){
    const form = document.getElementById("contactForm");
    if(!form) return;

    const fields = {
      name: { el: document.getElementById("cName"), err: document.getElementById("cNameErr"),
        validate: function(v){ return v.trim().length >= 2 ? "" : "Please enter your name."; } },
      email: { el: document.getElementById("cEmail"), err: document.getElementById("cEmailErr"),
        validate: function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address."; } },
      subject: { el: document.getElementById("cSubject"), err: document.getElementById("cSubjectErr"),
        validate: function(v){ return v.trim().length >= 3 ? "" : "Please add a short subject."; } },
      message: { el: document.getElementById("cMessage"), err: document.getElementById("cMessageErr"),
        validate: function(v){ return v.trim().length >= 10 ? "" : "Message should be at least 10 characters."; } }
    };

    function validateField(key){
      const f = fields[key];
      const message = f.validate(f.el.value);
      f.err.textContent = message;
      f.el.classList.toggle("error", !!message);
      return !message;
    }

    Object.keys(fields).forEach(function(key){
      fields[key].el.addEventListener("blur", function(){ validateField(key); });
      fields[key].el.addEventListener("input", function(){
        if(fields[key].el.classList.contains("error")) validateField(key);
      });
    });

    form.addEventListener("submit", function(e){
      e.preventDefault();
      let allValid = true;
      Object.keys(fields).forEach(function(key){
        if(!validateField(key)) allValid = false;
      });

      const successEl = document.getElementById("formSuccess");
      if(allValid){
        successEl.textContent = "Thanks for reaching out! This form isn't connected to an email service yet, so please also reach me directly via the contacts above until it is.";
        successEl.classList.add("show");
        form.reset();
      }else{
        if(successEl) successEl.classList.remove("show");
      }
    });
  });
})();
