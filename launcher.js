if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
document.getElementById("hoje").innerHTML = P.hojeHtml("");
TEMA.aplicaOculto();
