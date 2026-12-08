/** What every table application shares. */

export {createBriefing, createChrome, tableFoot} from "./chrome";
export type {
  Briefing, Chrome, ChoiceGroup, ChoiceOption, ChromeOptions, ChromeUpdate,
} from "./chrome";
export {
  clamp, describeArc, formatDelta, formatFactor, formatNumber, mixHex, organRadius, perfusionColor,
  PERFUSION_HIGH, PERFUSION_LOW, PERFUSION_NEUTRAL, polarPoint, vesselWidth,
} from "./format";
export {createGlyph} from "./glyph";
export {ICONS} from "@tui-core/kit/icons.mjs";
export type {Glyph, GlyphKind, TokenGlyph} from "./glyph";
export type {TableApp, TableHost, TableIndividual, TableMark} from "./host";
export {createLab, LAB_ROOM} from "./lab";
export {SURFACE, SURFACE_TEXT, surfaceScale, surfaceViewport, windowViewport} from "./surface";
export type {Lab, LabOptions} from "./lab";
export {createMirror, MIRROR_SOURCE} from "./mirror";
export type {Mirror, MirroredObject, MirrorState} from "./mirror";
export {createInfo, pointerPoints, tokenPoints} from "./info";
export {createPress, PRESS, pressTarget} from "./press";
export type {PressLayer, PressOptions, PressPoint, PressTarget} from "./press";
export type {InfoLayer, InfoPoint} from "./info";
export {createPlot} from "./plot";
export {chooseQuery} from "./query";
export {createQuiz} from "./quiz";
export type {Quiz, QuizChoice, QuizOptions, QuizQuestion} from "./quiz";
export type {Box, Plot, PlotAxis, PlotSeries, PlotTrace, PlotView} from "./plot";
export {createReadout, visibleStats} from "./readout";
export {namedRole} from "./roles";
export type {Named, NamedDial} from "./roles";
export {createSettings, pictogram, reportStatus} from "./settings";
export {clearStars, keepStars, readStars, starMarks, starsOf, watchStars} from "./stars";
export type {Stars} from "./stars";
export type {FigureKind, Pictogram, Settings, SettingsOptions} from "./settings";
export {normalizeSpeech, speechFor, speechKey} from "./speech";
export {sayHtml, sayLabel, SAY_PATH, SAY_WAVES, watchSay} from "./say";
export type {Speech} from "./speech";
export type {Readout, StatDefinition} from "./readout";
export {attributes, clear, line, svg, SVG_NS} from "./svg";
export type {Attributes} from "./svg";
export {BAND, bandOf, clipLine, createTokenLayer, trackSpan} from "./tokens";
export type {TokenBand, TokenCard, TokenCardKind, TokenLayer, TokenLayerUpdate} from "./tokens";
export type {Viewport} from "./types";
export {
  createVoice, isLevel, isLocale, LEVELS, levelRank, LOCALE_NAMES, LOCALES, say, shows, voiceOf,
} from "./voice";
export type {Level, Locale, Phrase, PhraseLevels, Voice} from "./voice";
export {
  bodyName, driveHint, GROWN_UP, keySpan, KIT_TEXT, languageOptions, markerSpan, organName,
  words,
} from "./words";
export type {DriveState, KitCopy} from "./words";
