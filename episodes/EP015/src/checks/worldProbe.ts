/**
 * Pure probe used by scripts/check-world.mjs (no React rendering): exposes the
 * SAME story functions the picture uses, so the checks measure what is drawn.
 */
export { B, countdownAt } from '../story/beats';
export { carFaces, carFootprint, mirrorFootprints, carPoint, carVisible, cushionState, DEBRIS, debrisState, gripPoint, rampOn, sF, sofaFootprints, sofaState, BITE_AT, bodyTopAt } from '../story/car';
export { castAt, drawnPose, handWorld, poseAt, reachDepth, PORTAL_HAND } from '../story/cast';
export { cartonAt, chickenAt, remoteAt, ripplesAt, trexAt, REMOTE_CONTACTS, REMOTE_PRESS, CARTON_CONTACTS, CHICKEN_FLOOR_CONTACTS } from '../story/props';
export { EXCEPTIONS } from '../story/exceptions';
export { SFX, sfxStart, duck, voActive, BEDS, TIRE_ON_FLOOR } from '../story/sfx';
export { CUTS } from '../shots/cuts';
export { splitAtPortal } from '../world/poly';
export { CAM, CAR, CAR_PORTAL_WIDTH, PROP, RAMP, ROOM, SOFA, TV, TREX, BODY, UNITS_PER_CM, project, charUnit, scaleAt } from '../world/space';
export { clampArm, heightCm, heightUnits } from '../world/body';
export { PLANT, LAMP } from '../world/Room';
export { COUNTDOWN_RECT, WATERMARK_RECT } from '../props/Ui15';
