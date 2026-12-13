/** What every table application shares. */

export {createBriefing, createChrome, fitTitle, tableFoot} from "./chrome.js";
export type {
  Briefing, Chrome, ChoiceGroup, ChoiceOption, ChromeOptions, ChromeUpdate,
} from "./chrome.js";
export {
  clamp, describeArc, formatDelta, formatFactor, formatNumber, mixHex, organRadius, perfusionColor,
  PERFUSION_HIGH, PERFUSION_LOW, PERFUSION_NEUTRAL, polarPoint, vesselWidth,
} from "./format.js";
export {createGlyph} from "./glyph.js";
export {ICONS} from "@tui-core/kit/icons.mjs";
export type {Glyph, GlyphKind, TokenGlyph} from "./glyph.js";
export type {TableApp, TableHost, TableIndividual, TableMark} from "./host.js";
export {createLab, LAB_ROOM} from "./lab.js";
export {
  glassPoint, SURFACE, SURFACE_TEXT, surfaceBox, surfacePoint, surfaceScale, surfaceTurned,
  surfaceViewport, TURN_QUERY, windowViewport,
} from "./surface.js";
export type {Point, SurfaceBox} from "./surface.js";
export type {Lab, LabOptions} from "./lab.js";
export {createMirror, MIRROR_SOURCE} from "./mirror.js";
export type {Mirror, MirroredObject, MirrorState} from "./mirror.js";
export {createInfo, pointerPoints, tokenPoints} from "./info.js";
export {createPress, PRESS, pressTarget} from "./press.js";
export type {PressLayer, PressOptions, PressPoint, PressTarget} from "./press.js";
export type {InfoLayer, InfoPoint} from "./info.js";
export {createPlot} from "./plot.js";
export {chooseQuery} from "./query.js";
export {createQuiz} from "./quiz.js";
export type {Quiz, QuizChoice, QuizOptions, QuizQuestion} from "./quiz.js";
export type {Box, Plot, PlotAxis, PlotSeries, PlotTrace, PlotView} from "./plot.js";
export {createReadout, visibleStats} from "./readout.js";
export {namedRole} from "./roles.js";
export type {Named, NamedDial} from "./roles.js";
export {createSettings, pictogram, reportStatus} from "./settings.js";
export {clearStars, keepStars, readStars, starMarks, starsOf, watchStars} from "./stars.js";
export type {Stars} from "./stars.js";
export type {FigureKind, Pictogram, Settings, SettingsOptions} from "./settings.js";
export {normalizeSpeech, speechFor, speechKey} from "./speech.js";
export {sayHtml, sayLabel, SAY_PATH, SAY_WAVES, watchSay} from "./say.js";
export type {Speech} from "./speech.js";
export type {Readout, StatDefinition} from "./readout.js";
export {attributes, clear, line, svg, SVG_NS} from "./svg.js";
export type {Attributes} from "./svg.js";
export {arrowOf, BAND, bandOf, changeOf, createTokenLayer, trackSpan} from "./tokens.js";
export type {
  DialCard, PlainCard, TokenBand, TokenCard, TokenCardKind, TokenChange, TokenLayer, TokenLayerUpdate,
} from "./tokens.js";
export type {Viewport} from "./types.js";
export {
  createVoice, isLevel, isLocale, LEVELS, levelRank, LOCALE_NAMES, LOCALES, say, shows, voiceOf,
} from "./voice.js";
export type {Level, Locale, Phrase, PhraseLevels, Voice} from "./voice.js";
export {
  bodyName, driveHint, GROWN_UP, keySpan, KIT_TEXT, languageOptions, markerSpan, organName,
  words,
} from "./words.js";
export type {DriveState, KitCopy} from "./words.js";
