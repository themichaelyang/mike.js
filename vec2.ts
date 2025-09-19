type VecOrNum = Vec2 | number

export class Vec2 {
  constructor(public x: number, public y: number) {}

  add(other: Vec2) {
    other = this.broadcast(other)
    return new Vec2(this.x + other.x, this.y + other.y)
  }

  sub(other: VecOrNum) {
    other = this.broadcast(other)
    return new Vec2(this.x - other.x, this.y - other.y)
  }

  mult(other: VecOrNum) {
    other = this.broadcast(other)
    return new Vec2(this.x * other.x, this.y * other.y)
  }

  div(other: VecOrNum) {
    other = this.broadcast(other)
    return new Vec2(this.x / other.x, this.y / other.y)
  }

  dot(other: Vec2) {
    return (this.x * other.x) + (this.y * other.y)
  }

  distance(other: Vec2) {
    return this.sub(other).magnitude
  }

  // https://articulatedrobotics.xyz/tutorials/coordinate-transforms/rotation-matrices-2d/#deriving-the-rotation-matrix
  rotate(angle: number, clockwise = true) {
    if (!clockwise) {
      angle = Angle.TAU - angle
    }
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    return new Vec2(this.x * cos - this.y * sin,
                    this.x * sin + this.y * cos)
    // return this.polar.rotate(angle).vec
  }
    
  // angle in radians
  rotateAbout(origin: Vec2, angle: number, clockwise = true) {
    return this.sub(origin).rotate(angle, clockwise).add(origin)
  }

  angleAbout(origin: Vec2) {
    return this.sub(origin).angle
  }

  towards(angle: number, length: number) {
    return this.add(Angle.direction(angle).mult(length))
  }

  get angle() {
    return this.polar.angle
  }

  get neg() {
    return new Vec2(-this.x, -this.y)
  }

  get abs() {
    return new Vec2(Math.abs(this.x), Math.abs(this.y))
  }

  get dup() {
    // always creates a new Vector, so you can free it from the pool
    return new Vec2(this.x, this.y)
  }

  get length() {
    return this.magnitude
  }

  get magnitude() {
    return Math.hypot(this.x, this.y)
    // return Math.sqrt(this.dot(this))
  }

  // rotate 90 degrees clockwise by swapping x <-> y and inverting
  get right() {
    return new Vec2(this.y, -this.x)
  }

  // rotate 90 degrees counterclockwise
  get left() {
    return new Vec2(-this.y, this.x)
  }

  get unit() {
    return this.div(this.magnitude)
  }

  get polar() {
    // atan can only handle top right quadrant, so need to adjust with atan2
    return new Polar2(this.length, Math.atan2(this.y, this.x))
  }

  get toArray() {
    return [this.x, this.y]
  }

  static fromArray(arr: [number, number]) {
    return new Vec2(arr[0], arr[1])
  }

  broadcast(other: VecOrNum, requireVec=false) {
    if (typeof(other) == "number") {
      if (requireVec) {
        throw TypeError("Must be a Vec2!")
      } else {
        return new Vec2(other, other)
      }
    } else {
      return other
    }
  }

  toString() {
    return `(${this.x.toFixed(4)}, ${this.y.toFixed(4)})`
  }
}

export function vec(...params: number[]) {
  if (params.length == 2) {
    return new Vec2(params[0], params[1])
  }
  else {
    throw new Error(`Invalid number of parameters! Received: ${params.length} parameters`)
  }
}

export class Polar2 {
  // angle in radians
  constructor(public r: number, public angle: number) {}

  rotate(rotation: number) {
    return new Polar2(this.r, this.angle + rotation)
  }

  get vec() {
    return new Vec2(this.r * Math.cos(this.angle), this.r * Math.sin(this.angle))
  }
}

export class Angle {
  static get TAU() {
    return 2 * Math.PI
  }

  static radiansToTurns(radians: number) {
    return radians / Angle.TAU
  }

  static turnsToRadians(turns: number) {
    return turns * Angle.TAU
  }

  static radiansToDegrees(radians: number) {
    return Angle.radiansToTurns(radians) * 360
  }

  static degreesToRadians(degrees: number) {
    return Angle.turnsToRadians(degrees / 360)
  }

  static direction(angle: number) {
    return new Vec2(Math.cos(angle), Math.sin(angle))
  }
}