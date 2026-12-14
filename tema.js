// Cor principal do site: aplica a cor guardada neste aparelho antes de a página aparecer
(function () {
  var CORES = {
    vermelho: ["#c4252f", "#ff4d58"],
    roxo: ["#7c3aed", "#b794ff"],
    azul: ["#2563eb", "#6aa8ff"],
    verde: ["#16a34a", "#5be08c"],
    laranja: ["#ea580c", "#ff9a5c"],
    rosa: ["#db2777", "#ff7ab8"]
  };
  window.FIN_CORES = CORES;
  window.aplicarCorFin = function (nome) {
    var c = CORES[nome] || CORES.vermelho;
    document.documentElement.style.setProperty("--destaque", c[0]);
    document.documentElement.style.setProperty("--destaque2", c[1]);
  };
  window.guardarCorFin = function (nome) {
    try { localStorage.setItem("fin_cor", nome); } catch (e) {}
  };
  var salvo = null;
  try { salvo = localStorage.getItem("fin_cor"); } catch (e) {}
  window.aplicarCorFin(salvo);
})();
