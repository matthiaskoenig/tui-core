/** The tangible input layer: TUIO 2.0 and the mouse, behind one interface. */

export {signedAngle, TWO_PI, unwrapAngle, wrapAngle} from "./angle";
export {hitTest} from "./hit-test";
export type {Anchor, Point} from "./hit-test";
export {
  MARKER_IDS, markerIds, markerOf, markersOn, parseMarkerIds, rolesOn,
} from "./markers";
export {createMockTableInput, MOCK_SOURCE} from "./mock";
export type {MockTableInput, MockTableInputOptions} from "./mock";
export {
  DEFAULT_TUIO_HOST, DEFAULT_TUIO_PATH, DEFAULT_TUIO_PORT, WebsocketTuioReceiver,
} from "./receiver";
export type {WebsocketTuioReceiverOptions} from "./receiver";
export {
  ABSOLUTE_SPAN, angleForValue, offsetOfValue, roleForMarker, valueAtOffset, valueFromAngle,
} from "./roles";
export type {RoleMode, RoleScale, TokenRole} from "./roles";
export {
  applyTuioObject, DEFAULT_SENSOR, emptySnapshot, removeTuioObject, sensorFromDim, withSensor,
} from "./snapshot";
export type {TuioObjectLike, TuioPointerLike, TuioSession, TuioTokenLike} from "./snapshot";
export {createTuioTableInput, DEFAULT_TUIO_VERSION, TUIO_VERSIONS} from "./tuio";
export type {TuioTableInputOptions, TuioVersion} from "./tuio";
export {
  carriedTracker, carryTracker, resolveTracker, SAME_ORIGIN_PATH, trackerOptions, trackerUrl,
} from "./options";
export {openTableInput} from "./table-input";
export type {TableInputOptions, TableInputSource} from "./table-input";
export type {PageOrigin, TrackerOptions} from "./options";
export type {
  SensorSize, TableInput, TableInputState, TableListener, TablePointer, TableSnapshot, TableStatus,
  TableToken,
} from "./types";
export {unassignedMarkers, valuesFromTokens, winningTokens} from "./surface";
