Dashboard: Control en Vivo de Productividad Case

Archivos principales:
- index.html: pagina principal
- styles.css: estilos
- app.js: logica y graficos
- data.json: data calculada desde Google Sheet usando solo asigancion y ola

Como abrir:
1. Abre esta carpeta en Visual Studio Code.
2. Ejecuta index.html con Live Server.

Importante:
La pagina usa fetch("./data.json"), por eso es mejor abrirla con Live Server o cualquier servidor local.
Si abres index.html con doble clic, algunos navegadores pueden bloquear la lectura de data.json.

Logica:
- No usa la hoja tareas.
- Usa asigancion.Tipo Asignac = Interno Bulk Pick como plan/pick activo.
- Usa asigancion.Tiempo Pick para medir productividad en vivo.
- Usa asigancion.Tipo Asignac = Distrib x Tda para validar contra drop picking.
- Usa ola para contexto de inicio/corte/estado de ola.
