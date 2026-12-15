# De-Gasified

*You were never the broken instrument.*

De-Gasified is a guided audio session of about three minutes, plus a short film, for people who were told for years that their memory, feelings and judgment can't be trusted. It turns a handful of published findings about memory and influence into a short practice you can run on a phone with headphones.

Live: https://thumpersecure.github.io/de-gasified/

## This is experimental

- Nobody has tested this session or film in a study. Whether it helps anyone is unknown.
- It is a practice exercise. It is not therapy, diagnosis or medical advice, and it does not replace support from a professional.
- The doubt section can be uncomfortable. Gentle mode skips it, and Pause and Exit are always on screen.
- The site shows a read-first pop-up with the full explanation before the session. You choose **I understand** to continue, and you can reopen it from the start panel.

## What happens in the session

1. **The weight.** A calm voice, a lamp that flickers while doubt is loud and steadies as it fades.
2. **What the doubt sounded like.** Overlapping, unclear voices and the phrases people hear. Then they cut out, and the room goes quiet. Gentle mode skips the voices.
3. **Questions.** One word in a question can change a memory. Ask yourself what happened, not whether it went the way they said.
4. **Say it aloud.** Think of one thing that happened today. Say it out loud. Breathe. Nothing is typed or recorded.
5. **Small steps.** Nobody loses their reality all at once, and it comes back the same way: one small step at a time.
6. **Predict and check.** You make a call, a tone is played, and *you* check it with your own ears.
7. **Who resists checking.** Good claims welcome being checked.
8. **One question to reflect on.** What's one thing you know is true today? You only think about it.
9. **A short warm outro.** Take a breath. What you saw was real.

The bar at the bottom shows where you are. Drag its handle to go back or forward.

## The science it draws on

The script was condensed from a longer post, which is the text of the read-first pop-up. That post was written from the study summaries in the ng-mindmarks wiki. Each part of the session leans on one finding, and each finding has limits.

| Part of the session | Finding it uses | The limit |
|---|---|---|
| "Memory is built, not recorded" and the Questions step | Loftus and Palmer (1974): changing one verb in a question ("smashed" or "hit") changed speed estimates, and a week later more of the "smashed" group reported broken glass that was not in the film. | Most subjects in every condition were not swayed. Holmes, Kassin and Flusberg (2024) did not find the speed effect overall in two preregistered experiments. The authors offered a framework, not a proven mechanism. |
| "Influence needs no lies" and "get your own sensors" | Doyen and colleagues (2012): experimenters who expected slow walking got it, passed on unwittingly, and their stopwatches drifted toward what they expected while infrared sensors did not. | One laboratory study about walking speed. The session uses it as an illustration of why an independent check beats anyone's say-so. |
| Small steps | Freedman and Fraser (1966): people who agreed to a small request were more likely to agree to a larger one later. | The study is about compliance with requests. Applying it to giving up, or rebuilding, trust in your own memory is this project's extension. |
| Who resists checking | Witkowski (2010): markers of unsound claims, such as contempt for testing and shifting the burden of proof onto the doubter. | Written about a body of research claims. Applying the markers to people is this project's extension. |
| No hidden or subliminal content | Greenwald and colleagues (1991): in a double-blind test, subliminal self-help tapes did not produce their claimed effects, yet about half of users believed they had improved. | This is why the session uses no hidden audio, and why "it felt like it worked" is not treated as evidence that it did. |

Parts that do not come from a study: the doubt voices, the say-it-aloud step, the tone prediction game, the closing question and the outro are design choices. The lighting, heartbeat and music set a mood. They are not claimed to change beliefs.

### Sources

- Loftus, E. F., & Palmer, J. C. (1974). Reconstruction of automobile destruction: An example of the interaction between language and memory. *Journal of Verbal Learning and Verbal Behavior, 13*(5), 585–589.
- Holmes, K. J., Kassin, L., & Flusberg, S. J. (2024). When does suggestive language shape memory for car accidents? Assessing the role of elaboration and pragmatics in a classic framing effect. *Proceedings of the 46th Annual Conference of the Cognitive Science Society*, 5349–5355.
- Doyen, S., Klein, O., Pichon, C.-L., & Cleeremans, A. (2012). Behavioral priming: It's all in the mind, but whose mind? *PLoS ONE, 7*(1), e29081.
- Freedman, J. L., & Fraser, S. C. (1966). Compliance without pressure: The foot-in-the-door technique. *Journal of Personality and Social Psychology, 4*(2), 195–202.
- Witkowski, T. (2010). Thirty-five years of research on Neuro-Linguistic Programming. NLP Research Data Base. State of the art or pseudoscientific decoration? *Polish Psychological Bulletin, 41*(2), 58–66.
- Greenwald, A. G., Spangenberg, E. R., Pratkanis, A. R., & Eskenazi, J. (1991). Double-blind tests of subliminal self-help audiotapes. *Psychological Science, 2*(2), 119–122.

## How it was made

- **Script:** condensed from the post above into four short narrations and one closing question.
- **Narration:** text-to-speech (ElevenLabs). Captions are timed from the speech's word timings.
- **Sound:** music, heartbeat, doubt voices and tones are synthesized in code. The session uses the browser's Web Audio. The film's sound was generated with Python and numpy.
- **Film:** frames rendered with Python (Pillow, numpy) and encoded with ffmpeg.
- **Site:** plain HTML, CSS and JavaScript, with no libraries.
- **AI assistance:** the code, the script condensing and the film pipeline were built with an AI coding assistant (Claude Code), directed by the author.
- **Testing:** automated checks in headless Chromium, and informal use on an iPhone. There has been no formal user testing.

## Privacy

- No analytics, no trackers, no fonts or scripts from other sites (see the strict Content-Security-Policy in `index.html`).
- Two small settings are stored in your browser: your Full or Gentle choice, and that you chose **I understand** on the pop-up. Nothing leaves your device.
- The microphone is never used. "Say it out loud" is for you only.
- A **Reduce motion** switch is on by default if your system asks for it, and the flicker is slow and low-contrast.

## Files

`index.html` and `app.js` (the session), `data.js` (caption timings), `audio/` (narration), `media/film.mp4` (the non-interactive film, a little over two minutes), `og.jpg` (share image), `manifest.webmanifest` and `icon-*.png` (home-screen app).

## If you need support now

If you are in danger, call 911. US support: National Domestic Violence Hotline 1-800-799-7233 (text START to 88788); 988 Suicide & Crisis Lifeline (call or text 988).
