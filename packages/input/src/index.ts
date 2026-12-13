/** The tangible input layer: TUIO 2.0 and the mouse, behind one interface. */

export {signedAngle, TWO_PI, unwrapAngle, wrapAngle} from "./angle.js";
export {hitTest} from "./hit-test.js";
export type {Anchor, Point} from "./hit-test.js";
export {
  MARKER_IDS, markerIds, markerOf, markersOn, parseMarkerIds, rolesOn,
} from "./markers.js";
export {createMockTableInput, MOCK_SOURCE, surfaceFraction} from "./mock.js";
export type {MockTableInput, MockTableInputOptions} from "./mock.js";
export {
  DEFAULT_TUIO_HOST, DEFAULT_TUIO_PATH, DEFAULT_TUIO_PORT, WebsocketTuioReceiver,
} from "./receiver.js";
export type {WebsocketTuioReceiverOptions} from "./receiver.js";
export {
  ABSOLUTE_SPAN, angleForValue, offsetOfValue, roleForMarker, valueAtOffset, valueFromAngle,
} from "./roles.js";
export type {RoleMode, RoleScale, TokenRole} from "./roles.js";
export {
  applyTuioObject, DEFAULT_SENSOR, emptySnapshot, removeTuioObject, sensorFromDim, withSensor,
} from "./snapshot.js";
export type {TuioObjectLike, TuioPointerLike, TuioSession, TuioTokenLike} from "./snapshot.js";
export {createTuioTableInput, DEFAULT_TUIO_VERSION, TUIO_VERSIONS} from "./tuio.js";
export type {TuioTableInputOptions, TuioVersion} from "./tuio.js";
export {
  carriedTracker, carryTracker, resolveTracker, SAME_ORIGIN_PATH, trackerOptions, trackerUrl,
} from "./options.js";
export {openTableInput} from "./table-input.js";
export type {TableInputOptions, TableInputSource} from "./table-input.js";
export type {PageOrigin, TrackerOptions} from "./options.js";
export type {
  SensorSize, TableInput, TableInputState, TableListener, TablePointer, TableSnapshot, TableStatus,
  TableToken,
} from "./types.js";
export {unassignedMarkers, valuesFromTokens, winningTokens} from "./surface.js";
