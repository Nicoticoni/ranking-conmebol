# Ranking Sudamericano

Sitio no oficial, independiente y no afiliado a la CONMEBOL, la FIFA ni a ningún club.

Un seguimiento estático, al estilo de live-tennis.eu, de:

- **Carrera al Mundial de Clubes 2029**: el ranking de la CONMEBOL que otorga 2 cupos para el Mundial de Clubes FIFA 2029, además de los 4 campeones de la Libertadores de 2025 a 2028.
- **Ranking de Clubes CONMEBOL**: el ranking oficial que se usa para armar los bombos de los sorteos, con una proyección en vivo a partir de los resultados de 2027.

No necesita compilación ni dependencias. Para servir la carpeta:

```bash
python3 -m http.server 8765
```

Después abrí http://localhost:8765.

## Actualizar los datos

| Archivo | Qué contiene |
|---|---|
| `js/espn-feed.js` | **Lector de datos en vivo** (lo comparten la página y el script de respaldo). La temporada y los intervalos de consulta están en `LIVE_CONFIG`. |
| `js/data-espn.js` | ID de equipo de ESPN → club y país. Agregá acá los clubes nuevos (la barra de estado avisa cuando hay equipos sin mapear). |
| `data/results.json` | Copia de respaldo que escribe GitHub Actions. La página la usa cuando ESPN no responde. |
| `js/results-2027.js` | Resultados cargados a mano. Solo se usan si no están disponibles ni los datos en vivo ni el respaldo. |
| `js/data-cwc.js` | Puntos acumulados en 2025–26, reglas de puntuación, cupos, límite por país y campeones. |
| `js/data-conmebol.js` | Ranking oficial de la CONMEBOL (edición dic-2026, con los puestos de dic-2025 para los movimientos) y los valores estimados por fase. |
| `js/data-clubs.js` | Nombres y países de los clubes. |
| `js/rules.js` | Motor de los rankings (funciones puras). |

El **editor de resultados** de la página permite probar escenarios hipotéticos. Se guardan solo en el localStorage del navegador.

## Actualización en vivo

- **En la página:** la página lee directamente el marcador público de ESPN. Consulta cada 30 s cuando hay un partido en juego o uno empieza en los próximos 15 minutos, y cada 5 minutos el resto del tiempo. Un partido en juego cuenta como si el marcador actual fuera el final (las filas provisorias llevan la etiqueta EN VIVO).
- **Respaldo:** `.github/workflows/update-results.yml` ejecuta `scripts/update-results.cjs` cada 15 minutos y hace commit de `data/results.json` solo cuando cambian los resultados. Se puede ejecutar a mano desde la pestaña Actions (*Run workflow*), indicando una temporada para probar, por ejemplo `2026`.
- **Modo de prueba:** abrí `?season=2026` para ver todo funcionando con la temporada 2026 completa.
- El endpoint de ESPN no es oficial ni está documentado, así que puede cambiar sin aviso. Si pasa, la página usa el último respaldo.

### Publicación (gratis)

1. El sitio se publica en Cloudflare (Workers con archivos estáticos) en https://rankingsudamericano.com. Cada push a `main` se despliega solo; la configuración está en `wrangler.jsonc`.
2. El repositorio es **público**: los minutos de Actions son ilimitados en repositorios públicos y la página lee el respaldo desde raw.githubusercontent.com.
3. En *Settings → Actions → General → Workflow permissions*, elegí *Read and write permissions* para que el workflow pueda hacer commit del respaldo.
4. Ejecutá el workflow una vez a mano desde la pestaña Actions para comprobar que funciona.

### Antes de cada commit

Si cambiaste algo en `css/` o `js/`, ejecutá:

```bash
python3 scripts/bump-version.py
```

Eso le pone una versión nueva a los enlaces de `index.html`, así los navegadores no mezclan archivos viejos con nuevos (CSS y JS se guardan en caché 1 día, ver `_headers`).

## Limitaciones de los datos

- Los puntos 2025 y 2026 del Mundial de Clubes se calcularon con los resultados de ESPN (`js/data-cwc-history.js`), no son una tabla oficial de la CONMEBOL. Las filas cuyo total difiere del publicado por la prensa llevan un punto naranja.
- Los clasificados a la Libertadores 2027 (`js/data-lib2027.js`) se actualizan a mano.
- El ranking oficial de la CONMEBOL se publica como imagen o PDF, por eso faltan muchos totales (`null`).
- Los valores de la Sudamericana en `data-conmebol.js` son provisorios.
- La proyección no aplica la depreciación anual del 10%.
