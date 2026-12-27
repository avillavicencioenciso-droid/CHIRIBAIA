# Voz en off de Raymi (BDPI) — ficha de uso

## Qué es
Voz en español generada con **ElevenLabs** para el video «Raymi, asistente virtual de la BDPI (próximamente)».
Archivos de esta carpeta (solo voz, sin música ni efectos):

| Archivo | Contenido |
|---|---|
| `raymi-voz-completa.mp3` | Las 8 escenas en una sola pista, con las pausas del video (108,9 s). Para ponerla debajo de otro video tal cual. |
| `escena-01.mp3` … `escena-08.mp3` | Una toma por escena, sin pausas. Para reordenar o reutilizar frases sueltas. |
| `guion-voz.json` | Textos exactos de cada escena y la configuración de voz. |

## Datos técnicos de la voz
- Servicio: ElevenLabs, endpoint `POST /v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128`
- **Voz (voice_id):** `cjVigY5qzO86Huf0OWal` — «Eric», voz prediseñada gratuita (no es peruana: habla español con algo de acento extranjero)
- **Modelo:** `eleven_multilingual_v2` (sin `language_code`; el texto en español basta)
- **Ajustes:** stability 0.5 · similarity_boost 0.75 · style 0.15 · use_speaker_boost true · speed 1.1
- Cada escena se genera con `previous_text` y `next_text` (para que la entonación enlace entre escenas)
- Salida: MP3 44,1 kHz; en el pipeline se decodifica a WAV mono 44,1 kHz

## Cómo reutilizarla en otro video
**Opción A — usar los audios tal cual (no cuesta nada).** Copia `raymi-voz-completa.mp3` o los `escena-XX.mp3` al nuevo proyecto y mézclalos con ffmpeg o con `sfx_mix.py --vo <archivo>` (baja la música sola mientras habla la voz y normaliza a −14 LUFS).

**Opción B — generar frases nuevas con la misma voz.** Hace falta una clave de ElevenLabs guardada como secreto del entorno (no pegarla en el chat). Con el plan gratuito hay **10.000 caracteres al mes**; el guion de Raymi usa ~1.500. Pasos: copiar `gen_vo.py` y `vo/script.json`, cambiar `scenes` por los textos nuevos y `tr` por la duración de las transiciones, y correr `ELEVENLABS_API_KEY=… python3 gen_vo.py`. Eso crea `vo/timing.js` (duración de cada escena y tiempo de cada palabra) y `audio/vo.wav`.

**Opción C — otra voz.** Cambia `voice` en `script.json`. Las voces peruanas de la biblioteca (por ejemplo «Joselo», `UK00oAtGYBrHBUbesfMv`) **no se pueden usar por API con el plan gratuito**; hace falta un plan de pago.

## Consejos de pronunciación y guion
- Escribe las cifras con letras («nueve mil trescientas treinta y dos») para que las lea bien.
- «Chiribaía» (con tilde) para que acentúe «ía»; «Raymi» se lee bien tal cual. Escribe las siglas como siempre («BDPI»).
- Una escena = un bloque de 8–15 s; la escena dura lo que dura su audio más un margen de ~0,3 s (el motor calcula esto solo).
- Las animaciones se sincronizan con la palabra que las nombra usando los tiempos de `vo/timing.js` (función `T(escena, palabra)` en `video.js`).

## Guion usado (8 escenas)
1. (8.9 s) ¡Hola! Soy Raymi, el asistente virtual de la BDPI. Muy pronto estaré disponible en la nueva página, para responder tus preguntas.
2. (12.6 s) La nueva BDPI es más visual e intuitiva: búsquedas más ágiles, navegación sencilla, y mapas interactivos. Y en cada página me encontrarás en la esquina, listo para ayudarte.
3. (12.0 s) Solo escribirás tu pregunta, con tus propias palabras, sin conocer términos técnicos. Yo buscaré en las fuentes oficiales de la BDPI, y te responderé con el enlace a la fuente, la ficha, o el mapa.
4. (17.6 s) Responderé según el tipo de consulta. Verde: información oficial, respuesta inmediata. Amarillo: responderé con una advertencia, cuando haga falta interpretar. Rojo: consulta especializada, que derivaré a un profesional.
5. (14.4 s) Cuando una consulta requiera atención especializada, la derivaré al equipo correspondiente: geográfico, cuantitativo, cualitativo o especializado. Y quedará registrada en un ticket, para que ninguna se pierda.
6. (11.0 s) Lo que los especialistas validen se guardará en una biblioteca de conocimiento. Y un panel de gestión mostrará qué consulta la gente, y qué información conviene actualizar.
7. (13.4 s) Estaré pensado para todos los públicos: la ciudadanía en general, estudiantes e investigadores, gobiernos regionales y locales, entidades públicas y privadas, y organizaciones representativas de pueblos indígenas.
8. (10.5 s) Una BDPI más cercana, accesible e inteligente. Un asistente que democratizará el acceso a la información oficial de los pueblos indígenas. Muy pronto, pregúntame lo que quieras.

## Lo que NO se guardó
- Las voces de los videos 1 («asistente») y 2 («mejora-web») no quedaron en el repositorio, solo sus guiones y tiempos (`vo/script.json`, `vo/timing.js`) y los MP4 finales (con música y efectos mezclados). Para recuperar su voz limpia hay que regenerarla con la Opción B (usan la misma voz y los mismos ajustes).
- La clave de ElevenLabs nunca se guardó en el repositorio.
