// =====================================================================
//  STORMWATCH  -  castles and houses for Minecraft Education / MakeCode
//  Paste this into the JAVASCRIPT tab (not Blocks, not Python).
//
//  CASTLES        bigcastle        midcastle        smallcastle
//  HOUSES         bighouse         midhouse         smallhouse
//  CHRISTMAS      xmasbigcastle    xmasmidcastle    xmassmallcastle
//                 xmasbighouse     xmasmidhouse     xmassmallhouse
//
//  buildtest   -> checks your Minecraft version and says how long each takes
//  come        -> your Agent teleports to you
//
//  If a build stops at section 20, type the same command with the number:
//     bigcastle 20      (stand on the gold start block first)
//
//  Use a FLAT world with cheats on. Everything is built SOUTH of you (Z goes
//  up) and replaces what is there. Keep the game open while it builds.
// =====================================================================

// where the middle of the build is
let cOX = 0
let cOY = 0
let cOZ = 0
let cBusy = false
let cSent = 0
let cMissed = 0
let cFirstMiss = ""
let cFlip = false
// what is being built: 1-3 = big, mid, small castle, 4-6 = big, mid, small house
let cKind = 0
let cXmas = false
let cHalf = 552
let cTile = 138
let cGrid = 8
// the section being built right now (nothing is placed outside of it)
let tX1 = 0
let tX2 = 0
let tZ1 = 0
let tZ2 = 0
// where the current piece goes: moved by mX mY mZ, turned mQ, then the whole side turned sQ
let mX = 0
let mY = 0
let mZ = 0
let mQ = 0
let sQ = 0
let pX = 0
let pZ = 0
let cSeed = 1

// stair directions: the side the tall back is on
const D_EAST = 0
const D_WEST = 1
const D_SOUTH = 2
const D_NORTH = 3

// ---------- materials (cTheme changes some of them for Christmas) ----------
const M_BRICK = "stone_bricks"
const M_MOSS = "mossy_stone_bricks"
const M_CRACK = "cracked_stone_bricks"
const M_CHISEL = "chiseled_stone_bricks"
const M_ANDESITE = "andesite"
const M_SMOOTH = "polished_andesite"
const M_SPRUCE = "spruce_planks"
const M_DARK = "dark_oak_planks"
const M_FENCE = "spruce_fence"
const M_WHITE = "white_terracotta"
const M_REDRUG = "red_carpet"
const M_REDWOOL = "red_wool"
const M_REDGLASS = "red_stained_glass"
const M_GOLDGLASS = "yellow_stained_glass"
const M_LEAF = 'spruce_leaves ["persistent_bit"=true]'
const M_OAKLEAF = 'oak_leaves ["persistent_bit"=true]'
const M_COBWALL = "cobblestone_wall"
const M_COBBLE = "cobblestone"
const M_DEEP = "polished_deepslate"
let M_SAND = "smooth_sandstone"
let M_GRASS = "grass_block"
let M_BLUERUG = "blue_carpet"
let M_BLUEWOOL = "blue_wool"
let M_BLUEGLASS = "blue_stained_glass"
let M_POPPY = "poppy"
let M_FLOWER2 = "dandelion"
let M_FLOWER3 = "cornflower"
let M_MOAT = "water"
let M_ROOF = "dark_oak_stairs"
let M_CONE = "dark_oak_planks"
let M_SLATE = "deepslate_tile_stairs"
let M_SLATETOP = "deepslate_tiles"
function cTheme(xmas: boolean) {
    cXmas = xmas
    M_SAND = "smooth_sandstone"
    M_GRASS = "grass_block"
    M_BLUERUG = "blue_carpet"
    M_BLUEWOOL = "blue_wool"
    M_BLUEGLASS = "blue_stained_glass"
    M_POPPY = "poppy"
    M_FLOWER2 = "dandelion"
    M_FLOWER3 = "cornflower"
    M_MOAT = "water"
    M_ROOF = "dark_oak_stairs"
    M_CONE = M_DARK
    M_SLATE = "deepslate_tile_stairs"
    M_SLATETOP = "deepslate_tiles"
    if (xmas) {
        M_SAND = "snow"
        M_GRASS = "snow"
        M_BLUERUG = "green_carpet"
        M_BLUEWOOL = "green_wool"
        M_BLUEGLASS = "green_stained_glass"
        M_POPPY = "lantern"
        M_FLOWER2 = M_REDRUG
        M_FLOWER3 = "green_carpet"
        M_MOAT = "packed_ice"
        M_ROOF = "quartz_stairs"
        M_CONE = "snow"
        M_SLATE = "quartz_stairs"
        M_SLATETOP = "snow"
    }
}

// =====================================================================
//  BLOCK NAMES  (Minecraft versions write them in different ways)
//  Newer:  stone_brick_stairs ["weirdo_direction"=2]
//  Older:  stone_brick_stairs ["weirdo_direction":2]   or   ... 2
//  Each block is tried once above the build, and what works is remembered.
// =====================================================================
let cJudge = 0              // how we can tell that a block was really placed
let cStyle = 0              // the way of writing that worked last
let cTX = 0                 // test spot
let cTY = 0
let cTZ = 0
let cAsked: string[] = []
let cAnswer: string[] = []
let cNoTurn = 0             // blocks whose settings never worked
const C_COLORS = ["white", "orange", "magenta", "light_blue", "yellow", "lime", "pink", "gray",
    "silver", "cyan", "purple", "blue", "brown", "green", "red", "black"]
const C_WOODS = ["oak", "spruce", "birch", "jungle", "acacia", "dark_oak"]

function cPlaces(b: string): boolean {
    const spot = "setblock " + cTX + " " + cTY + " " + cTZ + " "
    player.execute(spot + "air")
    const said = player.execute(spot + b)
    if (cJudge == 2) return !blocks.testForBlock(AIR, world(cTX, cTY, cTZ))
    return said
}
// moves the test spot and finds out how to tell good blocks from bad ones
function cTestSpot(x: number, y: number, z: number) {
    cTX = x
    cTY = y
    cTZ = z
    player.execute("setblock " + x + " " + (y - 1) + " " + z + " stone")
    if (cJudge > 0) return
    cJudge = 1
    if (cPlaces("stone") && !cPlaces("not_a_real_block")) return
    cJudge = 2
    if (cPlaces("stone") && !cPlaces("not_a_real_block")) return
    cJudge = 3
}
// number that old versions used for a block's settings, or -1
function cData(b: string): number {
    const on = b.indexOf("=true") > 0
    let at = b.indexOf("weirdo_direction")
    if (at > 0) {
        let n = parseInt(b.substr(at + 18, 1))
        if (on) n += 4
        return n
    }
    at = b.indexOf("facing_direction")
    if (at > 0) return parseInt(b.substr(at + 18, 1))
    at = b.indexOf('"direction"')
    if (at > 0) {
        let n = parseInt(b.substr(at + 12, 1))
        if (on) n += 8
        return n
    }
    if (b.indexOf("hanging") > 0 && on) return 1
    if (b.indexOf("growth") > 0 || b.indexOf("moisturized") > 0) return 7
    if (b.indexOf('"x"') > 0) return 4
    if (b.indexOf('"z"') > 0) return 8
    if (b.indexOf("persistent_bit") > 0) return 4
    return -1
}
function cEnds(name: string, tail: string): boolean {
    return name.length > tail.length && name.substr(name.length - tail.length, tail.length) == tail
}
// the name a block had in older versions: name|setting|value|number, or ""
function cOldName(name: string): string {
    if (name == "stone_bricks") return "stonebrick|stone_brick_type|default|0"
    if (name == "mossy_stone_bricks") return "stonebrick|stone_brick_type|mossy|1"
    if (name == "cracked_stone_bricks") return "stonebrick|stone_brick_type|cracked|2"
    if (name == "chiseled_stone_bricks") return "stonebrick|stone_brick_type|chiseled|3"
    if (name == "andesite") return "stone|stone_type|andesite|5"
    if (name == "polished_andesite") return "stone|stone_type|andesite_smooth|6"
    if (name == "smooth_sandstone") return "sandstone|sand_stone_type|smooth|2"
    if (name == "grass_block") return "grass|||0"
    if (name == "dandelion") return "yellow_flower|||0"
    if (name == "poppy") return "red_flower|flower_type|poppy|0"
    if (name == "cornflower") return "red_flower|flower_type|cornflower|9"
    if (name == "allium") return "red_flower|flower_type|allium|2"
    if (name == "oxeye_daisy") return "red_flower|flower_type|oxeye|8"
    for (let i = 0; i < 6; i++) {
        const w = C_WOODS[i]
        if (name == w + "_planks") return "planks|wood_type|" + w + "|" + i
        if (name == w + "_fence") return "fence|wood_type|" + w + "|" + i
        if (i < 4 && name == w + "_log") return "log|old_log_type|" + w + "|" + i
        if (i < 4 && name == w + "_leaves") return "leaves|old_leaf_type|" + w + "|" + i
        if (i > 3 && name == w + "_log") return "log2|new_log_type|" + w + "|" + (i - 4)
    }
    for (let i = 0; i < 16; i++) {
        const c = C_COLORS[i]
        if (name == c + "_wool") return "wool|color|" + c + "|" + i
        if (name == c + "_carpet") return "carpet|color|" + c + "|" + i
        if (name == c + "_terracotta") return "stained_hardened_clay|color|" + c + "|" + i
        if (name == c + "_stained_glass") return "stained_glass|color|" + c + "|" + i
    }
    return ""
}
// one way of writing a block, or "" if that way doesn't exist for it
function cWrite(b: string, style: number): string {
    const cut = b.indexOf(" [")
    let name = b
    let inner = ""
    if (cut > 0) {
        name = b.substr(0, cut)
        inner = b.substr(cut + 2, b.length - cut - 3)
    }
    let data = cData(b)
    if (style > 2) {
        const old = cOldName(name)
        if (old == "") return ""
        const part = old.split("|")
        name = part[0]
        if (part[1] != "") {
            const extra = '"' + part[1] + '"="' + part[2] + '"'
            if (inner == "") inner = extra
            else inner = extra + "," + inner
        }
        if (data < 0) data = parseInt(part[3])
        else data += parseInt(part[3])
    }
    if (style < 3 && b.indexOf("pillar_axis") > 0) data = data / 4
    const way = style % 3
    if (way == 2) {
        if (data < 0) return ""
        return name + " " + data
    }
    if (inner == "") return name
    if (way == 0) return name + " [" + inner + "]"
    return name + " [" + inner.split('"=').join('":') + "]"
}
function cTop(): string {
    return 'spruce_slab ["minecraft:vertical_half"="top"]'
}
function cResolve(b: string): string {
    if (b == "air") return b
    const known = cAsked.indexOf(b)
    if (known > -1) return cAnswer[known]
    const cut = b.indexOf(" [")
    let name = b
    if (cut > 0) name = b.substr(0, cut)
    let found = ""
    if (cut < 0 && cOldName(name) == "") found = b
    if (cJudge == 3) found = b
    if (found == "") {
        // first the way that worked last time, then all the others
        for (let i = -1; i < 6; i++) {
            let style = i
            if (i < 0) style = cStyle
            const way = cWrite(b, style)
            if (way != "" && cPlaces(way)) {
                found = way
                if (cut > 0) cStyle = style
                break
            }
        }
    }
    if (found == "" && b == cTop()) {
        found = M_SPRUCE
        const slabs = ['spruce_slab ["top_slot_bit"=true]', 'spruce_slab ["top_slot_bit":true]',
            'wooden_slab ["wood_type"="spruce","top_slot_bit"=true]', 'wooden_slab ["wood_type":"spruce","top_slot_bit":true]']
        for (let i = 0; i < 4; i++) {
            if (cPlaces(slabs[i])) {
                found = slabs[i]
                break
            }
        }
        if (found == M_SPRUCE) found = cResolve(M_SPRUCE)
    }
    if (found == "") {
        found = name
        cNoTurn += 1
    }
    player.execute("setblock " + cTX + " " + cTY + " " + cTZ + " air")
    cAsked.push(b)
    cAnswer.push(found)
    return found
}

// =====================================================================
//  SENDING COMMANDS
//  Fast mode keeps several commands going at once. A command only starts
//  when nothing that touches it is still being built, so the order is safe.
// =====================================================================
const C_LANES = 10
let cFast = false
let fBusy: boolean[] = []
let fX1: number[] = []
let fY1: number[] = []
let fZ1: number[] = []
let fX2: number[] = []
let fY2: number[] = []
let fZ2: number[] = []
let fBlock: string[] = []
for (let i = 0; i < C_LANES; i++) {
    fBusy.push(false)
    fX1.push(0)
    fY1.push(0)
    fZ1.push(0)
    fX2.push(0)
    fY2.push(0)
    fZ2.push(0)
    fBlock.push("")
}
function cAt(x: number, y: number, z: number): string {
    return (cOX + x) + " " + (cOY + y) + " " + (cOZ + z)
}
function cRun(command: string) {
    cSent += 1
    if (!player.execute(command)) {
        cMissed += 1
        if (cFirstMiss == "") cFirstMiss = command
    }
}
function cLane(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, b: string): number {
    let free = -1
    for (let i = 0; i < C_LANES; i++) {
        if (!fBusy[i]) free = i
        else if (fBlock[i] != b && !(x1 > fX2[i] + 1) && !(x2 < fX1[i] - 1) && !(y1 > fY2[i] + 1) && !(y2 < fY1[i] - 1)
            && !(z1 > fZ2[i] + 1) && !(z2 < fZ1[i] - 1)) return -1
    }
    return free
}
function cLaunch(lane: number, command: string) {
    fBusy[lane] = true
    loops.runInBackground(function () {
        cRun(command)
        fBusy[lane] = false
    })
}
function cSend(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, b: string, command: string) {
    if (!cFast) {
        cRun(command)
        return
    }
    let lane = cLane(x1, y1, z1, x2, y2, z2, b)
    while (lane < 0) {
        loops.pause(5)
        lane = cLane(x1, y1, z1, x2, y2, z2, b)
    }
    fX1[lane] = x1
    fY1[lane] = y1
    fZ1[lane] = z1
    fX2[lane] = x2
    fY2[lane] = y2
    fZ2[lane] = z2
    fBlock[lane] = b
    cLaunch(lane, command)
}
// waits until everything that was sent is built
function cWait() {
    for (let i = 0; i < C_LANES; i++) {
        while (fBusy[i]) loops.pause(5)
    }
}

// =====================================================================
//  HELPERS
// =====================================================================
// same numbers every time, so pieces that cross two sections still match up
function cRand(lo: number, hi: number): number {
    cSeed = (cSeed * 421 + 1663) % 7875
    return lo + Math.floor(cSeed * (hi - lo + 1) / 7875)
}
function cSpin(q: number) {
    for (let i = 0; i < q; i++) {
        const t = pX
        pX = -pZ
        pZ = t
    }
}
function cPoint(x: number, z: number) {
    pX = x
    pZ = z
    cSpin(mQ)
    pX += mX
    pZ += mZ
    cSpin(sQ)
}
function cMove(x: number, y: number, z: number, q: number) {
    mX = x
    mY = y
    mZ = z
    mQ = q
    cFlip = false
    cSeed = Math.abs(x * 7 + z * 13 + q * 101 + sQ * 977) % 7875
}
// is any of this area inside the section being built?
function cSeen(x1: number, z1: number, x2: number, z2: number): boolean {
    cPoint(x1, z1)
    const ax = pX
    const az = pZ
    cPoint(x2, z2)
    if (Math.max(ax, pX) < tX1 || Math.min(ax, pX) > tX2) return false
    if (Math.max(az, pZ) < tZ1 || Math.min(az, pZ) > tZ2) return false
    return true
}
// fills any box, cut to the current section and split when it is too big for one command
function cBox(xa: number, ya: number, za: number, xb: number, yb: number, zb: number, b: string) {
    cPoint(xa, za)
    const ax = pX
    const az = pZ
    cPoint(xb, zb)
    const x1 = Math.max(tX1, Math.min(ax, pX))
    const x2 = Math.min(tX2, Math.max(ax, pX))
    const z1 = Math.max(tZ1, Math.min(az, pZ))
    const z2 = Math.min(tZ2, Math.max(az, pZ))
    const y1 = Math.max(-3, Math.min(ya, yb) + mY)
    const y2 = Math.max(ya, yb) + mY
    if (x1 > x2 || z1 > z2 || y1 > y2) return
    cFill(x1, y1, z1, x2, y2, z2, b)
}
function cFill(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, b: string) {
    const w = x2 - x1 + 1
    const d = z2 - z1 + 1
    const size = w * d * (y2 - y1 + 1)
    if (size == 1) {
        cSend(x1, y1, z1, x1, y1, z1, b, "setblock " + cAt(x1, y1, z1) + " " + cResolve(b))
    } else if (size < 32769) {
        cSend(x1, y1, z1, x2, y2, z2, b, "fill " + cAt(x1, y1, z1) + " " + cAt(x2, y2, z2) + " " + cResolve(b))
    } else if (w > d) {
        const mx = x1 + Math.floor(w / 2)
        cFill(x1, y1, z1, mx - 1, y2, z2, b)
        cFill(mx, y1, z1, x2, y2, z2, b)
    } else {
        const mz = z1 + Math.floor(d / 2)
        cFill(x1, y1, z1, x2, y2, mz - 1, b)
        cFill(x1, y1, mz, x2, y2, z2, b)
    }
}
function cSet(x: number, y: number, z: number, b: string) {
    cBox(x, y, z, x, y, z, b)
}
function cAnimal(x: number, z: number, kind: string) {
    cPoint(x, z)
    if (pX < tX1 || pX > tX2 || pZ < tZ1 || pZ > tZ2) return
    cSend(pX, mY - 1, pZ, pX, mY + 2, pZ, "summon", "summon " + kind + " " + cAt(pX, mY, pZ))
}
// solid round slab or cylinder
function cDisc(cx: number, cz: number, r: number, y1: number, y2: number, b: string) {
    let last = -1
    for (let dz = r; dz > -1; dz--) {
        const w = Math.floor(Math.sqrt((r + 0.4) * (r + 0.4) - dz * dz))
        if (w > last) {
            cBox(cx - w, y1, cz - dz, cx + w, y2, cz + dz, b)
            last = w
        }
    }
}
// rectangle with rounded corners
function cRound(x1: number, z1: number, x2: number, z2: number, r: number, y1: number, y2: number, b: string) {
    let last = -1
    for (let dz = r; dz > -1; dz--) {
        const w = Math.floor(Math.sqrt((r + 0.4) * (r + 0.4) - dz * dz))
        if (w > last) {
            cBox(x1 + r - w, y1, z1 + r - dz, x2 - r + w, y2, z2 - r + dz, b)
            last = w
        }
    }
}
// boxes that can be turned 90 degrees: a = along, b = across
function cTurn(a1: number, y1: number, b1: number, a2: number, y2: number, b2: number, b: string) {
    if (cFlip) cBox(b1, y1, a1, b2, y2, a2, b)
    else cBox(a1, y1, b1, a2, y2, b2, b)
}
// blocks that face a direction, corrected for how the piece is turned
function cStairAny(name: string, d: number, up: string): string {
    const next = [2, 3, 1, 0]
    let dir = d
    for (let i = 0; i < mQ + sQ; i++) dir = next[dir]
    return name + ' ["weirdo_direction"=' + dir + ',"upside_down_bit"=' + up + ']'
}
function cStair(name: string, d: number): string {
    return cStairAny(name, d, "false")
}
function cStairUp(name: string, d: number): string {
    return cStairAny(name, d, "true")
}
function cLadder(d: number): string {
    const next = [0, 0, 5, 4, 2, 3]
    let dir = d
    for (let i = 0; i < mQ + sQ; i++) dir = next[dir]
    return 'ladder ["facing_direction"=' + dir + ']'
}
function cLog(name: string, axis: string): string {
    let a = axis
    if ((mQ + sQ) % 2 == 1) {
        if (axis == "x") a = "z"
        if (axis == "z") a = "x"
    }
    return name + ' ["pillar_axis"="' + a + '"]'
}
function cDir(d: number): number {
    if (cFlip) return (d + 2) % 4
    return d
}
function cHang(x: number, y: number, z: number) {
    cSet(x, y, z, 'lantern ["hanging"=true]')
}
function cLamp(x: number, y: number, z: number) {
    cSet(x, y, z, M_COBWALL)
    if (cXmas) {
        // candy cane lamp post
        cSet(x, y + 1, z, M_REDWOOL)
        cSet(x, y + 2, z, "snow")
    } else cBox(x, y + 1, z, x, y + 2, z, M_FENCE)
    cSet(x, y + 3, z, "lantern")
}
function cBed(x: number, y: number, z: number) {
    const dir = (mQ + sQ) % 4
    cSet(x, y, z, 'bed ["direction"=' + dir + ',"head_piece_bit"=false]')
    cSet(x, y, z + 1, 'bed ["direction"=' + dir + ',"head_piece_bit"=true]')
}
// =====================================================================
//  FURNITURE
// =====================================================================
// One furnished corner, 3 x 3 blocks. sx, sz = which corner of the room.
function cNook(px: number, y: number, pz: number, sx: number, sz: number, kind: number) {
    const x1 = px - sx
    const x2 = px - sx * 2
    const z1 = pz - sz
    const z2 = pz - sz * 2
    let back = D_EAST
    let front = D_WEST
    if (sx < 0) {
        back = D_WEST
        front = D_EAST
    }
    if (kind == 0) {            // bedroom
        cBox(x1, y, z1, x2, y, z2, M_REDRUG)
        cBed(px, y, Math.min(pz, z1))
        cSet(px, y, z2, "chest")
        cSet(x1, y, pz, "barrel")
        cSet(x1, y + 1, pz, "lantern")
        cBox(x2, y, pz, x2, y + 1, pz, "bookshelf")
    } else if (kind == 1) {     // dining table
        cBox(x1, y, pz, x1, y, z1, M_FENCE)
        cBox(x1, y + 1, pz, x1, y + 1, z1, M_REDRUG)
        cBox(px, y, pz, px, y, z1, cStair("spruce_stairs", back))
        cBox(x2, y, pz, x2, y, z1, cStair("spruce_stairs", front))
        cSet(px, y, z2, "barrel")
        cSet(px, y + 1, z2, "cake")
    } else if (kind == 2) {     // storage
        cBox(px, y, pz, px, y + 2, pz, "barrel")
        cSet(x1, y, pz, "barrel")
        cSet(x1, y + 1, pz, "flower_pot")
        cBox(px, y, z1, px, y + 1, z1, "hay_block")
        cSet(x2, y, pz, "chest")
        cSet(px, y, z2, "composter")
    } else if (kind == 3) {     // library
        cBox(px, y, pz, px, y + 2, z2, "bookshelf")
        cBox(x1, y, pz, x2, y + 2, pz, "bookshelf")
        cBox(x1, y, z1, x2, y, z2, M_BLUERUG)
        cSet(x1, y, z1, "lectern")
    } else if (kind == 4) {     // blacksmith
        cBox(px, y, pz, px, y + 1, pz, "blast_furnace")
        cSet(x1, y, pz, "smithing_table")
        cSet(x2, y, pz, "grindstone")
        cSet(px, y, z1, "cauldron")
        cSet(px, y, z2, "iron_block")
        cSet(x1, y, z1, "anvil")
    } else if (kind == 5) {     // kitchen
        cSet(px, y, pz, "smoker")
        cSet(px, y + 1, pz, M_COBWALL)
        cSet(x1, y, pz, "crafting_table")
        cSet(x2, y, pz, "barrel")
        cSet(x2, y + 1, pz, "cake")
        cSet(px, y, z1, "cauldron")
        cBox(px, y, z2, px, y + 1, z2, "barrel")
    } else if (kind == 6) {     // potion maker
        cBox(px, y, pz, px, y + 2, pz, "bookshelf")
        cSet(x1, y, pz, M_DARK)
        cSet(x1, y + 1, pz, "brewing_stand")
        cSet(px, y, z1, "enchanting_table")
        cSet(px, y, z2, "amethyst_block")
        cSet(px, y + 1, z2, "soul_lantern")
        cSet(x2, y, pz, "cauldron")
    } else if (kind == 7) {     // maps and planning
        cBox(x1, y, z1, x2, y, z2, M_BLUERUG)
        cSet(px, y, pz, "cartography_table")
        cSet(px, y + 1, pz, "lantern")
        cSet(x1, y, pz, "loom")
        cBox(x2, y, pz, x2, y + 1, pz, "bookshelf")
        cSet(px, y, z1, "lectern")
        cSet(px, y, z2, "chest")
    } else if (kind == 8) {     // weapons
        cBox(px, y, pz, px, y + 1, pz, "iron_bars")
        cSet(x1, y, pz, "fletching_table")
        cSet(x2, y, pz, "stonecutter_block")
        cSet(px, y, z1, "target")
        cSet(px, y + 1, z1, "target")
        cSet(px, y, z2, "barrel")
    } else if (kind == 9 && cXmas) {    // small Christmas tree with presents
        cSet(px, y, pz, "spruce_log")
        cBox(px, y + 1, pz, px, y + 3, pz, M_LEAF)
        cSet(px, y + 4, pz, "glowstone")
        cSet(x1, y + 1, pz, M_LEAF)
        cSet(px, y + 1, z1, M_LEAF)
        cSet(x1, y, pz, M_REDWOOL)
        cSet(px, y, z1, "green_wool")
        cSet(x1, y, z1, "gold_block")
        cSet(x2, y, pz, "white_wool")
    } else if (kind == 9) {     // indoor garden
        cBox(px, y, pz, x1, y, pz, "moss_block")
        cSet(px, y + 1, pz, "flowering_azalea")
        cSet(x1, y + 1, pz, "azalea")
        cSet(px, y, z1, "composter")
        cSet(px, y, z2, M_FENCE)
        cSet(px, y + 1, z2, "lantern")
    } else if (kind == 10) {    // treasure
        cBox(px, y, pz, px, y + 1, pz, "gold_block")
        cSet(x1, y, pz, "chest")
        cSet(px, y, z1, "emerald_block")
        cSet(px, y + 1, z1, "lantern")
        cSet(x2, y, pz, "gold_block")
        cSet(px, y, z2, "lapis_block")
    } else {                    // music and games
        cSet(px, y, pz, "jukebox")
        cSet(x1, y, pz, "noteblock")
        cSet(px, y, z1, "noteblock")
        cBox(x2, y, pz, x2, y + 1, pz, "bookshelf")
        cBox(x1, y, z1, x2, y, z2, M_REDRUG)
        cSet(px, y, z2, cStair("spruce_stairs", back))
    }
}
// four furnished corners that fit together
function cRoomBig(cx: number, y: number, cz: number, ox: number, oz: number, kind: number) {
    const a = [2, 0, 4, 3, 7, 5, 6, 10]
    const b = [8, 0, 8, 3, 3, 1, 3, 2]
    const c = [5, 1, 2, 7, 11, 2, 9, 7]
    const d = [1, 11, 4, 9, 7, 5, 6, 10]
    const k = kind % 8
    cNook(cx - ox, y, cz + oz, -1, 1, a[k])
    cNook(cx + ox, y, cz + oz, 1, 1, b[k])
    cNook(cx - ox, y, cz - oz, -1, -1, c[k])
    cNook(cx + ox, y, cz - oz, 1, -1, d[k])
}
function cRoom(cx: number, y: number, cz: number, o: number, kind: number) {
    cRoomBig(cx, y, cz, o, o, kind)
}
// =====================================================================
//  CHRISTMAS
// =====================================================================
function cPresent(x: number, y: number, z: number, i: number) {
    const paper = [M_REDWOOL, "green_wool", "white_wool"]
    cBox(x - 1, y, z - 1, x + 1, y + 1, z + 1, paper[i % 3])
    cBox(x, y, z - 1, x, y + 1, z + 1, "gold_block")
    cBox(x - 1, y, z, x + 1, y + 1, z, "gold_block")
}
function cGiantTree(x: number, y: number, z: number, r: number, h: number) {
    cBox(x, y, z, x, y + h - 1, z, "spruce_log")
    const toys = [M_REDWOOL, "glowstone", "gold_block", "glowstone", M_REDWOOL, "sea_lantern"]
    for (let k = 3; k < h; k += 2) {
        let w = Math.round((r + 1) * (h - k) / (h - 3))
        if (k % 4 == 1) w -= 1
        if (w < 1) w = 1
        if (k > h - 4) w = 0
        cDisc(x, z, w, y + k, y + k + 1, M_LEAF)
        if (w > 1) {
            const n = Math.round(w * 1.4) + 2
            for (let i = 0; i < n; i++) {
                const t = (i + k * 0.3) * 6.28318 / n
                cSet(x + Math.round(w * Math.cos(t)), y + k, z + Math.round(w * Math.sin(t)), toys[(i + k) % 6])
            }
        }
    }
    cBox(x - 1, y + h + 2, z, x + 1, y + h + 2, z, "gold_block")
    cBox(x, y + h + 1, z, x, y + h + 3, z, "glowstone")
    for (let i = 0; i < 6; i++) {
        const t = i * 1.047 + 0.5
        cPresent(x + Math.round((r - 1) * Math.cos(t)), y, z + Math.round((r - 1) * Math.sin(t)), i)
    }
}
function cWreath(x: number, y: number, z: number, r: number) {
    for (let i = 0; i < r * 8; i++) {
        const t = i * 6.28318 / (r * 8)
        let b = M_LEAF
        if (i % 4 == 2) b = M_REDWOOL
        cSet(x + Math.round(r * Math.cos(t)), y + Math.round(r * Math.sin(t)), z, b)
    }
    cBox(x - 1, y - r, z, x + 1, y - r, z, M_REDWOOL)
    cSet(x, y - r, z, "gold_block")
}
function cSnowman(x: number, y: number, z: number) {
    cBox(x - 1, y, z - 1, x + 1, y + 2, z + 1, "snow")
    cSet(x, y + 3, z, "snow")
    cBox(x - 2, y + 2, z, x - 2, y + 3, z, M_FENCE)
    cBox(x + 2, y + 2, z, x + 2, y + 3, z, M_FENCE)
    cSet(x, y + 1, z - 1, "coal_block")
    cSet(x, y + 4, z, "pumpkin")
    cSet(x, y + 5, z, "coal_block")
    cBox(x - 1, y + 3, z, x + 1, y + 3, z, M_REDWOOL)
}
// sleigh full of presents, pulled by two reindeer (front points north)
function cSleigh(x: number, y: number, z: number) {
    for (let s = -2; s < 3; s += 4) cBox(x + s, y, z - 4, x + s, y, z + 4, "gold_block")
    cBox(x - 2, y + 1, z - 3, x + 2, y + 1, z + 4, M_REDWOOL)
    cBox(x - 2, y + 2, z - 3, x + 2, y + 3, z + 4, M_REDWOOL)
    cBox(x - 1, y + 2, z - 2, x + 1, y + 3, z + 3, "air")
    cBox(x - 2, y + 4, z + 4, x + 2, y + 5, z + 4, M_REDWOOL)
    cBox(x - 1, y + 2, z, x + 1, y + 2, z, cStair("spruce_stairs", D_SOUTH))
    cPresent(x, y + 2, z + 2, 1)
    for (let s = -2; s < 3; s += 4) {
        cBox(x + s, y, z - 10, x + s, y + 1, z - 10, M_FENCE)
        cBox(x + s, y, z - 8, x + s, y + 1, z - 8, M_FENCE)
        cBox(x + s, y + 2, z - 10, x + s, y + 2, z - 8, "brown_wool")
        cBox(x + s, y + 3, z - 11, x + s, y + 3, z - 10, "brown_wool")
        cSet(x + s, y + 3, z - 12, M_REDWOOL)
        cBox(x + s, y + 4, z - 10, x + s, y + 5, z - 10, M_FENCE)
        cBox(x + s, y + 2, z - 7, x + s, y + 2, z - 4, M_FENCE)
    }
}

// =====================================================================
//  BUILDING PIECES
// =====================================================================
// battlements around a circle
function cCrown(cx: number, cz: number, r: number, y: number, tall: number) {
    const n = Math.round(r * 1.55)
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < 2; j++) {
            const t = (i + j * 0.3) * 6.28318 / n
            const x = cx + Math.round(r * Math.cos(t))
            const z = cz + Math.round(r * Math.sin(t))
            cBox(x, y, z, x, y + tall - 1, z, M_BRICK)
        }
    }
}
function cCone(cx: number, cz: number, r: number, y: number) {
    let level = y
    for (let k = r; k > 0; k--) {
        cDisc(cx, cz, k, level, level + 1, M_CONE)
        level += 2
    }
    cBox(cx, level, cz, cx, level + 3, cz, M_COBWALL)
    cSet(cx, level + 4, cz, "gold_block")
}
function cTrebuchet(cx: number, y: number, cz: number) {
    const logY = cLog("spruce_log", "y")
    for (let s = -3; s < 4; s += 6) {
        cBox(cx + s, y, cz - 5, cx + s, y, cz + 5, cLog("spruce_log", "z"))
        cBox(cx + s, y + 1, cz, cx + s, y + 7, cz, logY)
        for (let k = 1; k < 5; k++) {
            cSet(cx + s, y + k, cz - 5 + k, M_DARK)
            cSet(cx + s, y + k, cz + 5 - k, M_DARK)
        }
    }
    cBox(cx - 3, y, cz - 5, cx + 3, y, cz - 5, M_DARK)
    cBox(cx - 3, y, cz + 5, cx + 3, y, cz + 5, M_DARK)
    cBox(cx - 3, y + 7, cz, cx + 3, y + 7, cz, cLog("spruce_log", "x"))
    for (let k = -4; k < 9; k++) {
        cBox(cx, y + 7 + k, cz - k, cx, y + 8 + k, cz - k, M_SPRUCE)
    }
    cBox(cx - 1, y + 1, cz + 3, cx + 1, y + 3, cz + 5, M_COBBLE)
    cBox(cx, y + 12, cz - 9, cx, y + 14, cz - 9, M_FENCE)
}
// giant round tower. fy = ground floor block, n = number of 10-high stories.
// doorE..doorN = 1 when a wall joins on that side (doorways for the first 3 stories)
function cTower(cx: number, cz: number, r: number, fy: number, n: number,
    doorE: number, doorW: number, doorS: number, doorN: number, engine: boolean) {
    const top = fy + 10 * n
    // body with a wide base
    cDisc(cx, cz, r + 1, fy - 7, fy + 7, M_COBBLE)
    cDisc(cx, cz, r, fy + 8, top - 8, M_BRICK)
    // tall ribs all the way around
    const ribs = Math.round(r * 1.6)
    for (let i = 0; i < ribs; i++) {
        const t = (i + 0.5) * 6.28318 / ribs
        const x = cx + Math.round((r + 1) * Math.cos(t))
        const z = cz + Math.round((r + 1) * Math.sin(t))
        if (i % 2 == 0) cBox(x, fy + 1, z, x, top - 9, z, M_ANDESITE)
        else cBox(x, fy + 1, z, x, top - 16, z, M_BRICK)
    }
    // stone bands
    cDisc(cx, cz, r + 1, fy + 8, fy + 8, M_SMOOTH)
    if (n > 3) cDisc(cx, cz, r + 1, fy + 19, fy + 19, M_SMOOTH)
    if (n > 5) cDisc(cx, cz, r + 1, fy + 39, fy + 39, M_SMOOTH)
    // wide crown
    cDisc(cx, cz, r + 1, top - 9, top - 8, M_SMOOTH)
    cDisc(cx, cz, r + 2, top - 7, top - 5, M_BRICK)
    cDisc(cx, cz, r + 3, top - 4, top + 2, M_BRICK)
    cDisc(cx, cz, r + 2, top, top, M_SAND)
    cDisc(cx, cz, r + 2, top + 1, top + 2, "air")
    cCrown(cx, cz, r + 3, top + 3, 2)
    const slits = Math.round(r * 1.1)
    for (let i = 0; i < slits; i++) {
        const t = i * 6.28318 / slits
        const x = cx + Math.round((r + 3) * Math.cos(t))
        const z = cz + Math.round((r + 3) * Math.sin(t))
        cBox(x, top - 3, z, x, top - 1, z, M_DEEP)
    }
    // rooms
    const q = r - 3
    cDisc(cx, cz, q, fy + 1, top - 1, "air")
    cDisc(cx, cz, q, fy, fy, M_SPRUCE)
    for (let k = 1; k < n; k++) cDisc(cx, cz, q, fy + 10 * k, fy + 10 * k, M_SPRUCE)
    const o = Math.floor(q * 0.62)
    for (let k = 0; k < n; k++) {
        const y = fy + 10 * k
        // each side gets a doorway (where a wall joins) or a tall window
        cOpening(cx, cz, r, y, 1, 0, cDoorAt(doorE, k))
        cOpening(cx, cz, r, y, -1, 0, cDoorAt(doorW, k))
        cOpening(cx, cz, r, y, 0, 1, cDoorAt(doorS, k))
        cOpening(cx, cz, r, y, 0, -1, cDoorAt(doorN, k))
        cHang(cx + 4, y + 9, cz + 4)
        cHang(cx - 4, y + 9, cz + 4)
        cHang(cx + 4, y + 9, cz - 4)
        cHang(cx - 4, y + 9, cz - 4)
        const theme = k + Math.abs(mX + mZ + cx)
        cRoom(cx, y + 1, cz, o, theme)
        if (q > 12) {
            // the giant towers have space for twelve furnished corners
            cRoomBig(cx, y + 1, cz, 12, 6, theme + 3)
            cRoomBig(cx, y + 1, cz, 6, 12, theme + 5)
        }
    }
    // pillar with a ladder from the bottom to the roof
    cBox(cx - 1, fy + 1, cz - 1, cx + 1, top - 1, cz + 1, M_BRICK)
    cBox(cx, fy + 1, cz - 2, cx, top, cz - 2, cLadder(2))
    if (engine) cTrebuchet(cx, top + 1, cz + 5)
}
// 1 = wall joins here (3 stories of doors), 2 = only a front door, 0 = windows
function cDoorAt(side: number, k: number): boolean {
    if (side == 1) return k < 3
    return side == 2 && k == 0
}
function cOpening(cx: number, cz: number, r: number, y: number, dx: number, dz: number, door: boolean) {
    const a = r - 4
    const b = r + 4
    const sx = Math.abs(dz)
    const sz = Math.abs(dx)
    if (door) {
        cBox(cx + dx * a - sx, y + 1, cz + dz * a - sz, cx + dx * b + sx, y + 3, cz + dz * b + sz, "air")
    } else {
        cBox(cx + dx * a, y + 3, cz + dz * a, cx + dx * (r + 1), y + 6, cz + dz * (r + 1), "air")
        cBox(cx + dx * r, y + 3, cz + dz * r, cx + dx * r, y + 6, cz + dz * r, "glass")
    }
}
// thick castle wall with two hidden corridors and a walkway on top.
// out = which side faces the enemy (1 or -1)
function cCurtain(a1: number, a2: number, mid: number, out: number) {
    const f = mid + out * 5
    let toWall = D_NORTH
    if (out < 0) toWall = D_SOUTH
    cTurn(a1, -2, mid - 4, a2, 24, mid + 4, M_BRICK)
    cTurn(a1, -2, f, a2, 4, f, M_COBBLE)
    cTurn(a1, 13, mid + out * 4, a2, 13, mid + out * 4, M_SMOOTH)
    cTurn(a1, 25, mid - 4, a2, 25, mid + 4, M_SAND)
    cTurn(a1, 5, mid - 2, a2, 5, mid + 2, M_SPRUCE)
    cTurn(a1, 6, mid - 2, a2, 10, mid + 2, "air")
    cTurn(a1, 15, mid - 2, a2, 15, mid + 2, M_SPRUCE)
    cTurn(a1, 16, mid - 2, a2, 20, mid + 2, "air")
    // overhanging battlements
    cTurn(a1, 22, f, a2, 22, f, cStairUp("stone_brick_stairs", cDir(toWall)))
    cTurn(a1, 23, f, a2, 26, f, M_BRICK)
    cTurn(a1, 24, f, a2, 24, f, M_SMOOTH)
    cTurn(a1, 26, mid - out * 4, a2, 26, mid - out * 4, M_COBWALL)
    for (let a = a1; a < a2; a += 4) cTurn(a, 27, f, a + 1, 28, f, M_BRICK)
    // buttresses, arrow slits, inside windows and lanterns
    for (let a = a1 + 3; a < a2 - 5; a += 8) {
        cTurn(a, -2, f, a + 1, 20, f + out, M_BRICK)
        cTurn(a, -2, f + out, a + 1, 3, f + out, M_COBBLE)
        cTurn(a, 21, f, a + 1, 21, f + out, cStair("stone_brick_stairs", cDir(toWall)))
        const s = a + 5
        cTurn(s, 8, mid + out * 3, s, 10, mid + out * 4, "iron_bars")
        cTurn(s, 17, mid + out * 3, s, 19, mid + out * 4, "iron_bars")
        cTurn(s, 8, mid - out * 4, s + 1, 9, mid - out * 3, "glass")
        cTurn(s, 17, mid - out * 4, s + 1, 18, mid - out * 3, "glass")
        if (cXmas) {
            cTurn(a, 24, f, a, 24, f, M_REDWOOL)
            cTurn(a + 4, 24, f, a + 4, 24, f, "glowstone")
        }
        cTurn(s, 10, mid, s, 10, mid, 'lantern ["hanging"=true]')
        cTurn(s, 20, mid, s, 20, mid, 'lantern ["hanging"=true]')
    }
    // doors to the inside, banners outside, things in the corridors
    for (let a = a1 + 41; a < a2 - 8; a += 96) {
        cTurn(a, 6, mid - out * 5, a + 1, 8, mid - out * 3, "air")
        cTurn(a - 1, 9, mid - out * 5, a + 2, 9, mid - out * 5, M_DARK)
    }
    for (let a = a1 + 14; a < a2 - 8; a += 32) {
        let cloth = M_REDWOOL
        if (a % 64 == 0) cloth = M_BLUEWOOL
        cTurn(a, 12, mid + out * 5, a + 1, 19, mid + out * 5, cloth)
        cTurn(a, 16, mid + out * 5, a + 1, 16, mid + out * 5, "gold_block")
        cTurn(a, 6, mid + out * 2, a + 1, 7, mid + out * 2, "barrel")
        cTurn(a + 3, 6, mid + out * 2, a + 3, 6, mid + out * 2, "fletching_table")
        cTurn(a + 4, 6, mid + out * 2, a + 4, 6, mid + out * 2, "target")
        cTurn(a, 16, mid + out * 2, a, 17, mid + out * 2, "bookshelf")
        cTurn(a + 2, 16, mid + out * 2, a + 3, 16, mid + out * 2, "chest")
        cTurn(a, 26, mid - out * 2, a + 1, 26, mid - out * 2, "hay_block")
        cTurn(a + 8, 27, mid - out * 4, a + 8, 27, mid - out * 4, "lantern")
    }
    // old, worn stones
    for (let i = 0; i < Math.floor((a2 - a1) / 3); i++) {
        const a = cRand(a1, a2 - 2)
        const y = cRand(0, 1) * 10 + cRand(1, 2)
        let worn = M_MOSS
        if (i % 3 == 1) worn = M_CRACK
        if (i % 3 == 2) worn = M_ANDESITE
        if (y < 5) cTurn(a, y, f, a + cRand(0, 2), y + 1, f, worn)
        else cTurn(a, y, mid + out * 4, a + cRand(0, 2), y, mid + out * 4, worn)
    }
}
// pointed roof. a runs along the ridge. rib = spacing of stone ribs (0 = none)
function cGable(a1: number, b1: number, a2: number, b2: number, y: number, wall: string, rib: number) {
    let lo = b1 - 1
    let hi = b2 + 1
    let level = y
    if (cXmas) {
        cTurn(a1, level - 1, lo, a2, level - 1, lo, "glowstone")
        cTurn(a1, level - 1, hi, a2, level - 1, hi, "glowstone")
    }
    while (lo < hi) {
        if (lo + 1 < hi) {
            cTurn(a1, level, lo + 1, a1, level, hi - 1, wall)
            cTurn(a2, level, lo + 1, a2, level, hi - 1, wall)
        }
        cTurn(a1 - 1, level, lo, a2 + 1, level, lo, cStair(M_ROOF, cDir(D_SOUTH)))
        cTurn(a1 - 1, level, hi, a2 + 1, level, hi, cStair(M_ROOF, cDir(D_NORTH)))
        if (rib > 0) {
            for (let a = a1; a < a2 + 1; a += rib) {
                cTurn(a, level + 1, lo, a, level + 1, lo, cStair("stone_brick_stairs", cDir(D_SOUTH)))
                cTurn(a, level + 1, hi, a, level + 1, hi, cStair("stone_brick_stairs", cDir(D_NORTH)))
            }
        }
        lo += 1
        hi -= 1
        level += 1
    }
    cTurn(a1 - 1, level - 1, hi, a2 + 1, level - 1, lo, M_DARK)
    cTurn(a1 - 1, level, hi, a2 + 1, level, lo, M_COBWALL)
}
function cTree(x: number, y: number, z: number) {
    const h = cRand(9, 13)
    let r = 3
    for (let k = 3; k < h; k += 2) {
        cDisc(x, z, r, y + k, y + k, M_LEAF)
        if (r > 1) cDisc(x, z, r - 1, y + k + 1, y + k + 1, M_LEAF)
        if (k > h - 7 && r > 1) r -= 1
    }
    cBox(x, y, z, x, y + h - 1, z, "spruce_log")
    cBox(x, y + h, z, x, y + h + 1, z, M_LEAF)
    if (cXmas) {
        cSet(x, y + h + 2, z, "glowstone")
        cBox(x - 1, y + h - 1, z, x + 1, y + h - 1, z, "snow")
        const toys = [M_REDWOOL, "glowstone", "gold_block", "glowstone"]
        for (let i = 0; i < 8; i++) {
            const t = i * 0.785 + 0.3
            const s = 1 + (i % 2) * 2
            cSet(x + Math.round((4 - s / 2) * Math.cos(t)), y + 2 + s, z + Math.round((4 - s / 2) * Math.sin(t)), toys[i % 4])
        }
    }
}

// =====================================================================
//  STEPS
// =====================================================================
// 2: moat and the rock the castle stands on
function cRock() {
    cRound(-122, 24, 122, 258, 30, -2, -1, M_MOAT)
    for (let k = 0; k < 3; k++) {
        let b = M_ANDESITE
        if (k == 1) b = M_COBBLE
        const e = 4 - k * 2
        cRound(-92 - e, 52 - e, 92 + e, 230 + e, 10, -3 + k * 3, -1 + k * 3, b)
        for (let sx = -84; sx < 85; sx += 168) {
            cDisc(sx, 60, 20 + e, -3 + k * 3, -1 + k * 3, b)
            cDisc(sx, 222, 20 + e, -3 + k * 3, -1 + k * 3, b)
            cDisc(sx, 141, 14 + e, -3 + k * 3, -1 + k * 3, b)
        }
        cBox(-26 - e, -3 + k * 3, 42 - e, 26 + e, -1 + k * 3, 56, b)
    }
    // courtyard ground
    cBox(-79, 5, 65, 79, 5, 217, M_GRASS)
    for (let i = 0; i < 60; i++) {
        const x = cRand(-78, 74)
        const z = cRand(66, 212)
        cBox(x, 5, z, x + cRand(1, 4), 5, z + cRand(1, 4), M_COBBLE)
    }
}
// 3: bridge over the moat
function cBridge() {
    for (let k = 0; k < 6; k++) {
        cBox(-8, 0, 9 + k, 8, k, 9 + k, M_BRICK)
        cBox(-6, k, 9 + k, 6, k, 9 + k, cStair("stone_brick_stairs", D_SOUTH))
    }
    cBox(-8, 3, 15, 8, 5, 42, M_BRICK)
    cBox(-6, 5, 15, 6, 5, 49, M_SAND)
    cBox(-2, 5, 15, 2, 5, 49, M_SPRUCE)
    for (let z = 16; z < 40; z += 8) {
        cBox(-9, -3, z, 9, 4, z + 2, M_COBBLE)
        cBox(-8, 2, z + 3, 8, 2, z + 3, cStairUp("stone_brick_stairs", D_NORTH))
        cBox(-8, 2, z + 7, 8, 2, z + 7, cStairUp("stone_brick_stairs", D_SOUTH))
    }
    for (let s = -8; s < 9; s += 16) {
        cBox(s, 6, 15, s, 6, 42, M_BRICK)
        for (let z = 16; z < 42; z += 4) cBox(s, 7, z, s, 7, z + 1, M_BRICK)
        for (let z = 16; z < 43; z += 8) {
            cBox(s, 6, z, s, 8, z, M_SMOOTH)
            cSet(s, 9, z, "lantern")
        }
        // fire bowls at the start of the bridge
        cBox(s - 1, 0, 6, s + 1, 4, 8, M_BRICK)
        cBox(s - 1, 5, 6, s + 1, 5, 8, M_CHISEL)
        cSet(s, 6, 7, "campfire")
    }
    cBox(-4, -1, 3, 4, -1, 8, M_SAND)
    // two small lookout towers on the bank
    for (let s = -20; s < 21; s += 40) {
        cDisc(s, 14, 5, -1, 16, M_BRICK)
        cDisc(s, 14, 6, 14, 18, M_BRICK)
        cDisc(s, 14, 5, 17, 17, M_SAND)
        cDisc(s, 14, 5, 18, 18, "air")
        cCrown(s, 14, 6, 19, 1)
        cDisc(s, 14, 3, 0, 16, "air")
        cBox(s, 0, 8, s, 2, 11, "air")
        cBox(s, 0, 17, s, 17, 17, cLadder(2))
        cHang(s, 16, 14)
    }
}
// 4: the long outer walls
function cWalls() {
    cFlip = false
    cCurtain(-84, -14, 60, -1)
    cCurtain(14, 84, 60, -1)
    cCurtain(-84, 84, 222, 1)
    cFlip = true
    cCurtain(60, 222, -84, -1)
    cCurtain(60, 222, 84, 1)
    cFlip = false
}
// 5: gatehouse
function cGate() {
    cBox(-14, 5, 50, 14, 38, 70, M_BRICK)
    cBox(-15, 36, 49, 15, 40, 71, M_BRICK)
    cBox(-14, 39, 50, 14, 40, 70, "air")
    cBox(-14, 38, 50, 14, 38, 70, M_SAND)
    for (let x = -15; x < 15; x += 4) {
        cBox(x, 41, 49, x + 1, 42, 49, M_BRICK)
        cBox(x, 41, 71, x + 1, 42, 71, M_BRICK)
    }
    // guard rooms above the gate
    cBox(-12, 19, 53, 12, 25, 68, "air")
    cBox(-12, 18, 53, 12, 18, 68, M_SPRUCE)
    cBox(-12, 28, 53, 12, 35, 68, "air")
    cBox(-12, 27, 53, 12, 27, 68, M_SPRUCE)
    for (let x = -8; x < 9; x += 8) {
        for (let z = 56; z < 67; z += 5) {
            cHang(x, 25, z)
            cHang(x, 35, z)
        }
    }
    cBox(-4, 19, 60, 4, 19, 62, M_DARK)
    cBox(3, 19, 68, 3, 38, 68, cLadder(2))
    // doorways onto the wall walk, with steps up from the gate room
    for (let s = -1; s < 2; s += 2) {
        cBox(s * 13, 26, 59, s * 16, 28, 61, "air")
        cBox(s * 12, 25, 59, s * 14, 25, 61, M_SPRUCE)
        for (let k = 0; k < 7; k++) {
            cBox(s * (5 + k), 19, 59, s * (5 + k), 19 + k, 61, M_SPRUCE)
        }
        cBox(s * 8, 26, 59, s * 12, 29, 61, "air")
    }
    cRoomBig(0, 19, 60, 11, 7, 2)
    cRoomBig(0, 28, 60, 11, 7, 4)
    // big front windows
    for (let x = -6; x < 7; x += 6) {
        cBox(x - 1, 20, 50, x + 1, 24, 52, "air")
        cBox(x - 1, 20, 51, x + 1, 24, 51, M_REDGLASS)
        cBox(x - 1, 29, 50, x + 1, 33, 52, "glass")
        cBox(x - 1, 20, 69, x + 1, 24, 70, "glass")
        cBox(x - 1, 29, 69, x + 1, 33, 70, "glass")
    }
    // arched tunnel through the gate
    cBox(-4, 6, 49, 4, 11, 71, "air")
    cBox(-3, 12, 49, 3, 12, 71, "air")
    cBox(-2, 13, 49, 2, 13, 71, "air")
    cBox(-4, 5, 49, 4, 5, 71, M_SAND)
    cBox(-2, 5, 49, 2, 5, 71, M_SPRUCE)
    cBox(-4, 10, 54, 4, 13, 54, "iron_bars")
    cBox(-4, 10, 67, 4, 13, 67, "iron_bars")
    cHang(0, 13, 58)
    cHang(0, 13, 63)
    // twin front towers with pointed roofs
    for (let s = -15; s < 16; s += 30) {
        cDisc(s, 52, 8, -2, 44, M_BRICK)
        cDisc(s, 52, 9, -2, 8, M_COBBLE)
        cDisc(s, 52, 9, 24, 24, M_SMOOTH)
        cDisc(s, 52, 9, 38, 39, M_SMOOTH)
        cDisc(s, 52, 10, 40, 45, M_BRICK)
        cDisc(s, 52, 6, 6, 45, "air")
        for (let k = 0; k < 4; k++) {
            cDisc(s, 52, 6, 5 + k * 10, 5 + k * 10, M_SPRUCE)
            cBox(s, 8 + k * 10, 44, s, 11 + k * 10, 46, "iron_bars")
            cHang(s, 14 + k * 10, 52)
            cSet(s + 3, 6 + k * 10, 55, "barrel")
            cSet(s - 3, 6 + k * 10, 55, "chest")
        }
        cBox(s, 6, 58, s, 36, 58, cLadder(2))
        cCone(s, 52, 11, 46)
        cCrown(s, 52, 10, 46, 1)
    }
    if (cXmas) {
        cWreath(0, 33, 48, 4)
        for (let x = -11; x < 12; x += 22) cWreath(x, 22, 49, 2)
    }
    // doors from the tunnel into the towers
    cBox(-14, 6, 55, -5, 8, 55, "air")
    cBox(5, 6, 55, 14, 8, 55, "air")
}
// 6 and 7: the four giant corner towers
function cCornersFront() {
    cTower(-84, 60, 17, 5, 5, 1, 0, 1, 0, true)
    cTower(84, 60, 17, 5, 5, 0, 1, 1, 0, true)
}
function cCornersBack() {
    cTower(-84, 222, 17, 5, 6, 1, 0, 0, 1, true)
    cTower(84, 222, 17, 5, 6, 0, 1, 0, 1, true)
}
// 8: middle towers on the side walls
function cSideTowers() {
    cTower(-84, 141, 11, 5, 4, 2, 0, 1, 1, false)
    cTower(84, 141, 11, 5, 4, 0, 2, 1, 1, false)
}
// 9: village inside the walls
function cVillage() {
    // roads
    cBox(-5, 5, 72, 5, 5, 113, M_SAND)
    cBox(-58, 5, 92, 58, 5, 96, M_SAND)
    cBox(-60, 5, 92, -58, 5, 214, M_SAND)
    cBox(58, 5, 92, 60, 5, 214, M_SAND)
    cBox(-2, 5, 72, 2, 5, 113, M_SPRUCE)
    // fountain
    cDisc(0, 94, 14, 5, 5, M_SAND)
    cDisc(0, 94, 7, 5, 7, M_BRICK)
    cDisc(0, 94, 6, 6, 7, "water")
    cDisc(0, 94, 2, 5, 9, M_SMOOTH)
    cBox(0, 10, 94, 0, 14, 94, M_CHISEL)
    cSet(0, 15, 94, "water")
    for (let s = -12; s < 13; s += 24) {
        cLamp(s, 6, 86)
        cLamp(s, 6, 102)
        cBox(s - 1, 6, 94, s - 1, 6, 94, M_GRASS)
        cSet(s - 1, 7, 94, M_POPPY)
    }
    // houses
    cHouse(-36, 74, -24, 86, 1, 1)
    cHouse(24, 74, 36, 86, -1, 2)
    cHouse(-76, 84, -64, 96, 1, 0)
    cHouse(64, 84, 76, 96, -1, 3)
    cHouse(-40, 101, -28, 113, 1, 3)
    cHouse(28, 101, 40, 113, -1, 0)
    cHouse(-56, 101, -44, 113, 1, 2)
    cHouse(44, 101, 56, 113, -1, 1)
    // market stalls
    for (let i = 0; i < 4; i++) {
        let x = -20 + i * 9
        if (i > 1) x = -4 + i * 8
        let cloth = M_REDWOOL
        if (i % 2 == 1) cloth = M_BLUEWOOL
        cBox(x, 6, 76, x, 8, 76, M_FENCE)
        cBox(x + 4, 6, 76, x + 4, 8, 76, M_FENCE)
        cBox(x, 6, 79, x, 8, 79, M_FENCE)
        cBox(x + 4, 6, 79, x + 4, 8, 79, M_FENCE)
        cBox(x, 9, 76, x + 4, 9, 79, cloth)
        cBox(x + 1, 6, 79, x + 3, 6, 79, "barrel")
        cHang(x + 2, 8, 78)
    }
    // stables on the east side
    cBox(64, 5, 150, 77, 5, 176, M_SPRUCE)
    for (let z = 150; z < 177; z += 5) {
        cBox(77, 6, z, 77, 11, z, cLog("dark_oak_log", "y"))
        cBox(64, 6, z, 64, 11, z, cLog("dark_oak_log", "y"))
        cBox(69, 6, z, 77, 7, z, M_FENCE)
        if (z < 175) {
            cBox(75, 6, z + 2, 76, 6, z + 3, "hay_block")
            cSet(74, 6, z + 4, "cauldron")
            cHang(66, 11, z + 2)
        }
    }
    cBox(64, 12, 150, 77, 12, 176, M_DARK)
    cFlip = true
    cGable(150, 64, 176, 77, 13, M_SPRUCE, 0)
    cFlip = false
    // training yard
    cBox(64, 5, 186, 77, 5, 200, "sand")
    for (let z = 188; z < 200; z += 4) {
        cBox(74, 6, z, 74, 7, z, M_FENCE)
        cSet(74, 8, z, "hay_block")
        cSet(66, 6, z, "target")
    }
    if (cXmas) {
        cBox(-1, 8, 93, 1, 15, 95, "air")
        cGiantTree(0, 6, 94, 9, 32)
        cSnowman(-12, 6, 84)
        cSnowman(12, 6, 84)
    }
    // pond garden on the west side
    cDisc(-69, 164, 7, 4, 5, M_MOSS)
    cDisc(-69, 164, 6, 5, 5, M_MOAT)
    cSet(-69, 5, 164, "sea_lantern")
    for (let i = 0; i < 45; i++) {
        const x = cRand(-77, -62)
        const z = cRand(174, 198)
        cSet(x, 5, z, M_GRASS)
        cSet(x, 6, z, M_POPPY)
    }
    cTree(-72, 6, 180)
    cTree(-65, 6, 190)
    cTree(-73, 6, 199)
    cTree(-72, 6, 118)
    cTree(72, 6, 118)
    cTree(70, 6, 207)
    for (let z = 110; z < 210; z += 16) {
        cLamp(-57, 6, z + 10)
        cLamp(57, 6, z + 10)
    }
}
// 10: raised keep terrace with a dungeon and treasure room inside
function cTerrace() {
    cBox(-56, 5, 122, 56, 13, 216, M_BRICK)
    cBox(-55, 13, 123, 55, 13, 215, M_SAND)
    cBox(-52, 13, 126, 52, 13, 212, M_SMOOTH)
    cBox(-57, 11, 121, 57, 11, 121, M_SMOOTH)
    for (let x = -54; x < 56; x += 6) {
        if (x < -12 || x > 10) cBox(x, 5, 121, x + 1, 12, 121, M_COBBLE)
    }
    for (let z = 124; z < 216; z += 6) {
        cBox(-57, 6, z, -57, 12, z + 1, M_COBBLE)
        cBox(57, 6, z, 57, 12, z + 1, M_COBBLE)
    }
    // battlements around the terrace
    for (let x = -56; x < 56; x += 3) {
        if (x < -11 || x > 9) cBox(x, 14, 122, x + 1, 15, 122, M_BRICK)
        cBox(x, 14, 216, x + 1, 15, 216, M_BRICK)
    }
    for (let z = 122; z < 216; z += 3) {
        cBox(-56, 14, z, -56, 15, z + 1, M_BRICK)
        cBox(56, 14, z, 56, 15, z + 1, M_BRICK)
    }
    // grand staircase
    for (let k = 0; k < 8; k++) {
        cBox(-10, 5, 114 + k, 10, 6 + k, 114 + k, M_BRICK)
        cBox(-8, 6 + k, 114 + k, 8, 6 + k, 114 + k, cStair("stone_brick_stairs", D_SOUTH))
        cBox(-2, 7 + k, 114 + k, 2, 7 + k, 114 + k, "air")
    }
    for (let s = -10; s < 11; s += 20) {
        cBox(s, 14, 121, s, 17, 122, M_CHISEL)
        cSet(s, 18, 121, "campfire")
        cBox(s, 6, 113, s, 8, 113, M_CHISEL)
        cSet(s, 9, 113, "campfire")
    }
    // royal garden on the terrace
    mY += 14
    for (let x = -50; x < 4; x += 18) {
        cBox(x, -1, 127, x + 13, -1, 145, M_GRASS)
        cBox(x, 0, 127, x + 13, 0, 145, M_OAKLEAF)
        cBox(x + 1, 0, 128, x + 12, 0, 144, "air")
        cBox(x + 6, 0, 127, x + 7, 0, 145, "air")
        cBox(x + 6, -1, 127, x + 7, -1, 145, M_SAND)
        cFlowers(x + 2, 129, x + 5, 143, 12)
        cFlowers(x + 8, 129, x + 11, 143, 12)
        cSmallTree(x + 3, 0, 132, M_OAKLEAF)
        cSmallTree(x + 10, 0, 140, M_OAKLEAF)
        cLamp(x + 15, 0, 128)
        cLamp(x + 15, 0, 144)
        cBench(x + 14, 136)
    }
    for (let z = 190; z < 212; z += 10) {
        cBox(50, 0, z, 50, 1, z, M_CHISEL)
        cBox(50, 2, z, 50, 4, z, "quartz_block")
        cSet(50, 5, z, "gold_block")
        cLamp(50, 0, z - 5)
        cLamp(-50, 0, z - 5)
    }
    mY -= 14
    // dungeon (door on the left of the stairs)
    cBox(-50, 6, 125, -14, 10, 145, "air")
    cBox(-50, 5, 125, -14, 5, 145, M_COBBLE)
    cBox(-21, 6, 121, -19, 8, 124, "air")
    for (let x = -48; x < -22; x += 6) {
        cBox(x, 6, 138, x, 10, 145, M_BRICK)
        cBox(x + 1, 6, 138, x + 5, 10, 138, "iron_bars")
        cBox(x + 3, 6, 138, x + 3, 7, 138, "air")
        cSet(x + 2, 6, 144, "hay_block")
        cHang(x + 3, 10, 132)
    }
    cNook(-15, 6, 144, 1, 1, 8)
    cNook(-15, 6, 126, 1, -1, 1)
    cNook(-49, 6, 126, -1, -1, 4)
    // treasure room (door on the right of the stairs)
    cBox(14, 6, 125, 50, 10, 145, "air")
    cBox(14, 5, 125, 50, 5, 145, M_DEEP)
    cBox(19, 6, 121, 21, 8, 124, "air")
    for (let i = 0; i < 26; i++) {
        const x = cRand(26, 48)
        const z = cRand(128, 143)
        if (i % 3 == 0) cSet(x, 6, z, "chest")
        else cBox(x, 6, z, x, 6 + cRand(0, 1), z, "gold_block")
    }
    cSet(46, 6, 135, "diamond_block")
    cSet(46, 7, 135, "emerald_block")
    for (let x = 18; x < 50; x += 8) {
        cHang(x, 10, 130)
        cHang(x, 10, 140)
    }
}
// 11: great throne hall
function cGreatHall() {
    cBox(-46, 14, 150, -2, 32, 182, M_BRICK)
    cBox(-44, 14, 152, -4, 32, 180, "air")
    cBox(-44, 13, 152, -4, 13, 180, M_SPRUCE)
    cBox(-47, 14, 149, -1, 15, 149, M_COBBLE)
    cBox(-47, 31, 149, -1, 31, 149, M_SMOOTH)
    cBox(-47, 31, 183, -1, 31, 183, M_SMOOTH)
    for (let x = -46; x < 0; x += 8) {
        cBox(x - 1, 14, 148, x + 1, 28, 149, M_BRICK)
        cBox(x - 1, 14, 183, x + 1, 28, 184, M_BRICK)
        cBox(x - 1, 29, 149, x + 1, 29, 149, cStair("stone_brick_stairs", D_SOUTH))
        if (x < -5) {
            let g = M_BLUEGLASS
            if (x == -30 || x == -14) g = M_REDGLASS
            cBox(x + 3, 18, 150, x + 5, 27, 151, "air")
            cBox(x + 3, 18, 151, x + 5, 27, 151, g)
            cBox(x + 4, 18, 151, x + 4, 28, 151, M_GOLDGLASS)
            cBox(x + 3, 18, 181, x + 5, 27, 182, g)
        }
    }
    cFlip = false
    cGable(-46, 150, -2, 182, 33, M_BRICK, 11)
    // roof beams and chandeliers
    for (let x = -38; x < -4; x += 8) {
        cBox(x, 33, 151, x, 33, 181, cLog("dark_oak_log", "z"))
        cBox(x, 34, 166, x, 46, 166, cLog("dark_oak_log", "y"))
        cBox(x, 28, 166, x, 32, 166, M_FENCE)
        cBox(x - 2, 27, 166, x + 2, 27, 166, M_DARK)
        cBox(x, 27, 164, x, 27, 168, M_DARK)
        cHang(x - 2, 26, 166)
        cHang(x + 2, 26, 166)
        cHang(x, 26, 164)
        cHang(x, 26, 168)
        // columns
        cBox(x, 14, 157, x + 1, 32, 158, M_SMOOTH)
        cBox(x, 14, 174, x + 1, 32, 175, M_SMOOTH)
    }
    // front doors (middle) and red carpet to the throne
    cBox(-20, 14, 148, -16, 14, 151, M_SAND)
    cBox(-21, 14, 148, -15, 20, 151, M_CHISEL)
    cBox(-20, 14, 147, -16, 19, 151, "air")
    cBox(-40, 14, 164, -5, 14, 168, M_REDRUG)
    cBox(-20, 14, 152, -16, 14, 163, M_REDRUG)
    // throne on steps, west end
    cBox(-44, 14, 158, -40, 14, 174, M_SMOOTH)
    cBox(-44, 15, 161, -42, 15, 171, M_SMOOTH)
    cBox(-40, 15, 164, -40, 15, 168, M_REDRUG)
    cBox(-44, 16, 164, -44, 22, 168, M_REDWOOL)
    cBox(-43, 16, 165, -43, 19, 167, "gold_block")
    cSet(-42, 16, 166, cStair("quartz_stairs", D_WEST))
    cSet(-42, 16, 165, "gold_block")
    cSet(-42, 16, 167, "gold_block")
    cRoomBig(-25, 14, 166, 17, 13, 3)
    cRoomBig(-18, 14, 166, 4, 13, 7)
    // feast tables with benches
    for (let z = 160; z < 173; z += 12) {
        cBox(-36, 14, z, -24, 14, z, M_DARK)
        cBox(-12, 14, z, -6, 14, z, M_DARK)
        cBox(-36, 14, z - 1, -24, 14, z - 1, cStair("spruce_stairs", D_NORTH))
        cBox(-36, 14, z + 1, -24, 14, z + 1, cStair("spruce_stairs", D_SOUTH))
        cSet(-34, 15, z, "lantern")
        cSet(-30, 15, z, "cake")
        cSet(-26, 15, z, "lantern")
        cSet(-9, 15, z, "lantern")
    }
}
// 12: domed royal library, armory and covered passage
function cDome() {
    const cx = 30
    const cz = 165
    cDisc(cx, cz, 16, 14, 44, M_BRICK)
    cDisc(cx, cz, 17, 14, 17, M_COBBLE)
    cDisc(cx, cz, 17, 28, 29, M_SMOOTH)
    cDisc(cx, cz, 17, 42, 44, M_SMOOTH)
    for (let i = 0; i < 16; i++) {
        const t = (i + 0.5) * 6.28318 / 16
        const x = cx + Math.round(17 * Math.cos(t))
        const z = cz + Math.round(17 * Math.sin(t))
        cBox(x, 14, z, x, 46, z, M_ANDESITE)
        cSet(x, 47, z, "lantern")
        const gx = cx + Math.round(16 * Math.cos(t + 0.2))
        const gz = cz + Math.round(16 * Math.sin(t + 0.2))
        cBox(gx, 32, gz, gx, 38, gz, M_GOLDGLASS)
    }
    // dome with stone ribs
    for (let k = 0; k < 17; k++) {
        const r = Math.round(Math.sqrt(17 * 17 - k * k))
        cDisc(cx, cz, r, 45 + k, 45 + k, M_CONE)
        for (let i = 0; i < 8; i++) {
            const t = i * 6.28318 / 8
            cSet(cx + Math.round((r + 0.6) * Math.cos(t)), 45 + k, cz + Math.round((r + 0.6) * Math.sin(t)), M_BRICK)
        }
    }
    for (let k = 0; k < 15; k++) {
        const r = Math.round(Math.sqrt(15 * 15 - k * k))
        cDisc(cx, cz, r, 45 + k, 45 + k, "air")
    }
    // little lantern house and golden spire on top
    cDisc(cx, cz, 4, 62, 63, M_SMOOTH)
    cCrown(cx, cz, 3, 64, 4)
    cDisc(cx, cz, 4, 68, 68, M_SMOOTH)
    cSet(cx, 64, cz, "glowstone")
    cCone(cx, cz, 3, 69)
    // inside: three levels of books around an open middle
    cDisc(cx, cz, 13, 14, 44, "air")
    cDisc(cx, cz, 13, 13, 13, M_DARK)
    cDisc(cx, cz, 6, 13, 13, M_SAND)
    for (let y = 23; y < 34; y += 10) {
        cDisc(cx, cz, 13, y, y, M_SPRUCE)
        cDisc(cx, cz, 13, y + 1, y + 1, M_FENCE)
        cDisc(cx, cz, 13, y + 1, y + 1, "air")
        cDisc(cx, cz, 9, y + 1, y + 1, M_FENCE)
        cDisc(cx, cz, 8, y, y + 1, "air")
    }
    for (let level = 0; level < 3; level++) {
        for (let i = 0; i < 16; i++) {
            if (i % 4 == 0) continue
            const t = i * 6.28318 / 16
            const x = cx + Math.round(12 * Math.cos(t))
            const z = cz + Math.round(12 * Math.sin(t))
            cBox(x, 14 + level * 10, z, x + 1, 18 + level * 10, z, "bookshelf")
        }
        for (let s = -11; s < 12; s += 22) {
            if (level < 2) {
                cHang(cx + s, 22 + level * 10, cz + 3)
                cHang(cx + s, 22 + level * 10, cz - 3)
            }
        }
    }
    // ladder between the levels
    cBox(cx, 14, cz + 13, cx, 34, cz + 13, cLadder(2))
    cBox(cx, 24, cz + 12, cx, 25, cz + 12, "air")
    // giant chandelier
    cBox(cx, 44, cz, cx, 60, cz, M_FENCE)
    cDisc(cx, cz, 3, 43, 43, M_DARK)
    for (let s = -3; s < 4; s += 6) {
        cHang(cx + s, 42, cz)
        cHang(cx, 42, cz + s)
    }
    cSet(cx, 14, cz, "enchanting_table")
    cSet(cx - 3, 14, cz + 3, "lectern")
    cSet(cx + 3, 14, cz + 3, "cartography_table")
    cRoom(cx, 14, cz, 7, 3)
    // passage to the throne hall
    cBox(-3, 14, 161, 18, 21, 169, M_BRICK)
    cBox(-4, 14, 163, 18, 18, 167, "air")
    cBox(-4, 13, 163, 18, 13, 167, M_SPRUCE)
    cBox(-3, 14, 164, 18, 14, 166, M_REDRUG)
    cFlip = false
    cGable(-1, 161, 12, 169, 22, M_BRICK, 0)
    cHang(1, 18, 165)
    cHang(8, 18, 165)
    // front door of the library
    cBox(cx - 2, 14, cz - 17, cx + 2, 18, cz - 12, "air")
    // armory hall in front
    cBox(12, 14, 127, 48, 22, 141, M_BRICK)
    cBox(13, 14, 128, 47, 22, 140, "air")
    cBox(13, 13, 128, 47, 13, 140, M_SPRUCE)
    for (let x = 12; x < 49; x += 6) {
        cBox(x, 14, 126, x, 21, 126, M_COBBLE)
        cBox(x, 14, 142, x, 21, 142, M_COBBLE)
        if (x < 48) {
            cBox(x + 2, 16, 127, x + 4, 19, 127, "glass")
            cBox(x + 2, 16, 141, x + 4, 19, 141, "glass")
            cBox(x + 3, 23, 127, x + 3, 23, 141, cLog("dark_oak_log", "z"))
            cHang(x + 3, 22, 131)
            cHang(x + 3, 22, 137)
        }
    }
    cGable(12, 127, 48, 141, 23, M_BRICK, 12)
    cBox(28, 14, 141, 32, 17, 142, "air")
    cBox(12, 14, 133, 12, 16, 135, "air")
    cRoomBig(21, 14, 134, 8, 5, 2)
    cRoomBig(39, 14, 134, 8, 5, 5)
    for (let x = 30; x < 31; x += 5) {
        cSet(x, 14, 129, "anvil")
        cSet(x + 1, 14, 129, "grindstone")
        cBox(x + 2, 14, 129, x + 2, 15, 129, "barrel")
        cBox(x, 14, 134, x + 2, 14, 134, M_DARK)
    }
}
// 13: chapel with twin square towers and stone arches
function cChapel() {
    for (let s = -36; s < -11; s += 24) {
        const x1 = s - 7
        const x2 = s + 7
        cBox(x1, 14, 193, x2, 66, 207, M_BRICK)
        cBox(x1 - 1, 14, 192, x2 + 1, 18, 208, M_COBBLE)
        cBox(x1 - 1, 34, 192, x2 + 1, 34, 208, M_SMOOTH)
        cBox(x1 - 1, 50, 192, x2 + 1, 50, 208, M_SMOOTH)
        cBox(x1 - 1, 65, 192, x2 + 1, 66, 208, M_SMOOTH)
        for (let cxs = x1 - 1; cxs < x2 + 2; cxs += 15) {
            cBox(cxs, 14, 192, cxs + 1, 70, 193, M_ANDESITE)
            cBox(cxs, 14, 207, cxs + 1, 70, 208, M_ANDESITE)
        }
        cBox(x1 + 2, 14, 195, x2 - 2, 64, 205, "air")
        for (let k = 0; k < 5; k++) {
            const y = 13 + 10 * k
            cBox(x1 + 2, y, 195, x2 - 2, y, 205, M_SPRUCE)
            cHang(s - 3, y + 8, 200)
            cHang(s + 3, y + 8, 200)
            cBox(s - 3, y + 9, 200, s + 3, y + 9, 200, M_DARK)
            cBox(s - 1, y + 4, 192, s + 1, y + 8, 194, M_BLUEGLASS)
            cBox(s - 1, y + 4, 206, s + 1, y + 8, 208, M_BLUEGLASS)
            cRoom(s, y + 1, 200, 4, (k + 1) % 5)
        }
        cBox(s, 14, 205, s, 53, 205, cLadder(2))
        cFlip = true
        cGable(193, x1, 207, x2, 67, M_BRICK, 7)
        cFlip = false
    }
    // chapel between the towers
    cBox(-29, 14, 190, -19, 36, 208, M_BRICK)
    cBox(-28, 14, 192, -20, 36, 206, "air")
    cBox(-28, 13, 192, -20, 13, 206, M_SMOOTH)
    cFlip = true
    cGable(190, -29, 208, -19, 37, M_BRICK, 6)
    cFlip = false
    cBox(-26, 14, 189, -22, 19, 191, "air")
    cDiscWindow(-24, 27, 190, 3)
    cBox(-26, 18, 207, -22, 30, 208, M_REDGLASS)
    cBox(-24, 18, 207, -24, 32, 208, M_GOLDGLASS)
    cBox(-25, 14, 191, -23, 14, 203, M_REDRUG)
    for (let z = 194; z < 202; z += 2) {
        cBox(-28, 14, z, -26, 14, z, cStair("spruce_stairs", D_NORTH))
        cBox(-22, 14, z, -20, 14, z, cStair("spruce_stairs", D_NORTH))
    }
    cBox(-26, 14, 204, -22, 14, 205, M_CHISEL)
    cSet(-24, 15, 204, "gold_block")
    cSet(-26, 15, 204, "lantern")
    cSet(-22, 15, 204, "lantern")
    for (let z = 194; z < 206; z += 5) {
        cBox(-28, 33, z, -20, 33, z, M_DARK)
        cHang(-24, 32, z)
    }
    // doors into both towers
    cBox(-32, 14, 199, -29, 16, 200, "air")
    cBox(-20, 14, 199, -16, 16, 200, "air")
    // flying arches high between the towers
    for (let z = 195; z < 206; z += 5) {
        for (let i = 0; i < 13; i++) {
            const t = i * 3.14159 / 12
            cBox(-24 + Math.round(5 * Math.cos(t)), 52 + Math.round(6 * Math.sin(t)), z,
                -24 + Math.round(5 * Math.cos(t)), 53 + Math.round(6 * Math.sin(t)), z + 1, M_BRICK)
        }
    }
}
function cDiscWindow(cx: number, cy: number, z: number, r: number) {
    for (let dy = -r; dy < r + 1; dy++) {
        const w = Math.floor(Math.sqrt((r + 0.4) * (r + 0.4) - dy * dy))
        let g = M_BLUEGLASS
        if (dy == 0) g = M_GOLDGLASS
        cBox(cx - w, cy + dy, z, cx + w, cy + dy, z, g)
    }
}
// 14: the king's tower, the tallest of all, and the forest outside
function cKingTower() {
    cTower(26, 200, 11, 13, 7, 0, 0, 0, 2, false)
    cBox(25, 14, 186, 27, 17, 194, "air")
    cBox(24, 13, 185, 28, 13, 192, M_SAND)
    cTrebuchet(26, 84, 204)
    cSet(26 + 4, 14, 194, "lantern")
    // trees on the outer bank
    for (let i = 0; i < 2; i++) {
        cTree(-114 + cRand(0, 4), 0, 12 + cRand(0, 6))
        cTree(110 + cRand(0, 4), 0, 12 + cRand(0, 6))
    }
    for (let x = -100; x < 101; x += 14) {
        if (x < -30 || x > 30) cTree(x + cRand(0, 5), 0, 12 + cRand(0, 6))
    }
}

// two-story timber house, 13 x 13, front door on the east side.
// floor is at y 6 like the citadel courtyard
function cHouse(x1: number, z1: number, x2: number, z2: number, door: number, kind: number) {
    const y = 6
    const cx = x1 + 6
    const cz = z1 + 6
    let wall = M_WHITE
    if (kind % 3 == 1) wall = "brick_block"
    if (kind % 4 == 3) wall = M_SPRUCE
    cBox(x1, y - 1, z1, x2, y - 1, z2, M_SPRUCE)
    cBox(x1, y, z1, x2, y + 4, z2, M_COBBLE)
    cBox(x1, y + 5, z1, x2, y + 10, z2, wall)
    cBox(x1 + 1, y, z1 + 1, x2 - 1, y + 10, z2 - 1, "air")
    cBox(x1, y + 5, z1, x2, y + 5, z2, M_DARK)
    for (let i = 0; i < 13; i += 4) {
        cBox(x1, y, z1 + i, x1, y + 10, z1 + i, cLog("dark_oak_log", "y"))
        cBox(x2, y, z1 + i, x2, y + 10, z1 + i, cLog("dark_oak_log", "y"))
    }
    for (let i = 2; i < 12; i += 8) {
        for (let h = 1; h < 8; h += 6) {
            cBox(x1, y + h, z1 + i, x1, y + h + 1, z1 + i, "glass")
            cBox(x2, y + h, z1 + i, x2, y + h + 1, z1 + i, "glass")
            cBox(x1 + i, y + h, z1, x1 + i + 1, y + h + 1, z1, "glass")
            cBox(x1 + i, y + h, z2, x1 + i + 1, y + h + 1, z2, "glass")
        }
    }
    cFlip = true
    cGable(z1, x1, z2, x2, y + 11, wall, 0)
    cFlip = false
    let dx = x2
    if (door < 0) dx = x1
    cBox(dx, y, cz, dx, y + 2, cz + 1, "air")
    if (cXmas) {
        cSet(dx + door, y + 6, cz, M_LEAF)
        cSet(dx + door, y + 8, cz, M_LEAF)
        cSet(dx + door, y + 7, cz - 1, M_LEAF)
        cSet(dx + door, y + 7, cz + 1, M_LEAF)
        cSet(dx + door, y + 7, cz, M_REDWOOL)
    }
    // porch, lamps, flower boxes, chimney
    cBox(dx + door, y + 4, cz - 2, dx + door * 2, y + 4, cz + 3, M_DARK)
    cBox(dx + door * 2, y, cz - 2, dx + door * 2, y + 3, cz - 2, M_FENCE)
    cBox(dx + door * 2, y, cz + 3, dx + door * 2, y + 3, cz + 3, M_FENCE)
    cHang(dx + door, y + 3, cz - 1)
    cBox(dx + door, y, z1 + 1, dx + door, y, z1 + 3, "moss_block")
    cSet(dx + door, y + 1, z1 + 1, M_POPPY)
    cSet(dx + door, y + 1, z1 + 2, "flowering_azalea")
    cSet(dx + door, y + 1, z1 + 3, M_FLOWER2)
    cBox(dx - door * 13, y, z1 + 3, dx - door * 13, y + 19, z1 + 4, M_COBBLE)
    cSet(dx - door * 13, y + 20, z1 + 3, "campfire")
    // inside
    cBox(cx, y, z1 + 1, cx, y + 5, z1 + 1, cLadder(3))
    cHang(cx, y + 4, cz)
    cBox(x1 + 1, y + 10, cz, x2 - 1, y + 10, cz, cLog("dark_oak_log", "x"))
    cHang(cx, y + 9, cz)
    cBox(cx - 1, y, cz - 2, cx + 1, y, cz + 3, M_REDRUG)
    cBox(cx, y, cz, cx, y, cz + 1, M_FENCE)
    cBox(cx, y + 1, cz, cx, y + 1, cz + 1, M_BLUERUG)
    cSet(cx, y, cz - 1, cStair("spruce_stairs", D_NORTH))
    cSet(cx, y, cz + 2, cStair("spruce_stairs", D_SOUTH))
    cBox(cx - 1, y + 6, cz - 1, cx + 1, y + 6, cz + 2, M_BLUERUG)
    cRoom(cx, y, cz, 5, kind)
    cRoom(cx, y + 6, cz, 5, 1 + (kind % 2) * 2)
    if (kind % 2 == 1) cNook(cx - 5, y + 6, cz + 5, -1, 1, 0)
}
function cSmallTree(x: number, y: number, z: number, leaf: string) {
    const h = cRand(4, 6)
    cBox(x - 2, y + h - 1, z - 1, x + 2, y + h, z + 1, leaf)
    cBox(x - 1, y + h - 1, z - 2, x + 1, y + h, z + 2, leaf)
    cBox(x - 1, y + h + 1, z - 1, x + 1, y + h + 1, z + 1, leaf)
    cBox(x, y, z, x, y + h, z, "oak_log")
    if (cXmas) {
        cBox(x - 1, y + h + 2, z - 1, x + 1, y + h + 2, z + 1, "snow")
        cSet(x - 2, y + h - 1, z + 1, "glowstone")
        cSet(x + 2, y + h - 1, z - 1, "glowstone")
        cSet(x + 1, y + h, z + 2, M_REDWOOL)
        cSet(x - 1, y + h, z - 2, M_REDWOOL)
    }
}
function cFlowers(x1: number, z1: number, x2: number, z2: number, n: number) {
    const kinds = [M_POPPY, M_FLOWER2, M_FLOWER3]
    if (cXmas) {
        // presents and little fir trees in the snow instead of flowers
        for (let i = 0; i < n / 6; i++) {
            const x = cRand(x1, x2)
            const z = cRand(z1, z2)
            if (i % 2 == 0) {
                cSet(x, 0, z, M_REDWOOL)
                cSet(x, 1, z, "gold_block")
            } else {
                cBox(x, 0, z, x, 2, z, M_LEAF)
                cSet(x, 3, z, "glowstone")
            }
        }
        return
    }
    for (let i = 0; i < n; i++) cSet(cRand(x1, x2), 0, cRand(z1, z2), kinds[i % 3])
}
function cBench(x: number, z: number) {
    cBox(x, 0, z, x + 2, 0, z, cStair("spruce_stairs", D_SOUTH))
}
function cWell(x: number, z: number) {
    cBox(x - 2, -1, z - 2, x + 2, 0, z + 2, M_COBBLE)
    cBox(x - 1, -2, z - 1, x + 1, 0, z + 1, "water")
    for (let s = -2; s < 3; s += 4) {
        cBox(x + s, 1, z - 2, x + s, 3, z - 2, M_FENCE)
        cBox(x + s, 1, z + 2, x + s, 3, z + 2, M_FENCE)
    }
    cBox(x - 2, 4, z - 2, x + 2, 4, z + 2, M_DARK)
    cBox(x - 1, 5, z - 1, x + 1, 5, z + 1, M_DARK)
    cHang(x, 3, z)
}
function cStall(x: number, z: number, i: number) {
    let cloth = M_REDWOOL
    if (i % 2 == 1) cloth = M_BLUEWOOL
    for (let s = 0; s < 5; s += 4) {
        cBox(x + s, 0, z, x + s, 2, z, M_FENCE)
        cBox(x + s, 0, z + 3, x + s, 2, z + 3, M_FENCE)
    }
    cBox(x, 3, z, x + 4, 3, z + 3, cloth)
    cBox(x + 1, 3, z, x + 1, 3, z + 3, "bone_block")
    cBox(x + 3, 3, z, x + 3, 3, z + 3, "bone_block")
    const goods = ["melon_block", "pumpkin", "hay_block", "gold_block", "bookshelf", "honeycomb_block"]
    cBox(x + 1, 0, z + 3, x + 3, 0, z + 3, "barrel")
    cSet(x + 1, 1, z + 3, goods[i % 6])
    cSet(x + 3, 1, z + 3, "cake")
    cHang(x + 2, 2, z + 1)
}
function cFountain(x: number, z: number) {
    cDisc(x, z, 9, -1, -1, M_SAND)
    cDisc(x, z, 6, 0, 1, M_BRICK)
    if (cXmas) {
        cGiantTree(x, 0, z, 5, 20)
        return
    }
    cDisc(x, z, 5, 0, 1, "water")
    cDisc(x, z, 1, 0, 3, M_SMOOTH)
    cBox(x, 4, z, x, 7, z, M_CHISEL)
    cSet(x, 8, z, "water")
}

// =====================================================================
//  BIG CITY BUILDINGS  (each one fits in about 66 x 66, middle at 0,0)
// =====================================================================
function cArena() {
    cDisc(0, 0, 30, -1, 14, M_BRICK)
    cDisc(0, 0, 31, 13, 14, M_SMOOTH)
    for (let k = 1; k < 7; k++) {
        cDisc(0, 0, 30 - k * 2, 15 - k * 2, 14, "air")
        cDisc(0, 0, 30 - k * 2, 14 - k * 2, 14 - k * 2, M_SAND)
        cDisc(0, 0, 29 - k * 2, 14 - k * 2, 14 - k * 2, M_SMOOTH)
    }
    cDisc(0, 0, 16, 0, 14, "air")
    cDisc(0, 0, 16, -1, -1, "sand")
    cCrown(0, 0, 30, 15, 2)
    for (let i = 0; i < 24; i++) {
        const t = (i + 0.5) * 6.28318 / 24
        const x = Math.round(31 * Math.cos(t))
        const z = Math.round(31 * Math.sin(t))
        cBox(x, 0, z, x, 16, z, M_SMOOTH)
        cSet(x, 17, z, "lantern")
    }
    // four tunnels and a royal box
    cBox(-2, 0, -33, 2, 4, 33, "air")
    cBox(-33, 0, -2, 33, 4, 2, "air")
    cBox(-5, 10, 24, 5, 10, 30, M_DARK)
    cBox(-5, 15, 24, 5, 15, 30, M_REDWOOL)
    for (let s = -5; s < 6; s += 10) cBox(s, 11, 24, s, 14, 24, M_FENCE)
    cBox(-1, 11, 28, 1, 11, 28, cStair("quartz_stairs", D_SOUTH))
    for (let s = -8; s < 9; s += 16) {
        cBox(s, 0, s, s, 2, s, M_FENCE)
        cSet(s, 3, s, "target")
        cBox(s, 0, -s, s + 1, 1, -s, "hay_block")
    }
}
function cMaze() {
    cBox(-30, -1, -30, 30, -1, 30, M_SAND)
    for (let k = 0; k < 6; k++) {
        const r = 30 - k * 4
        cBox(-r, 0, -r, r, 3, -r, M_OAKLEAF)
        cBox(-r, 0, r, r, 3, r, M_OAKLEAF)
        cBox(-r, 0, -r, -r, 3, r, M_OAKLEAF)
        cBox(r, 0, -r, r, 3, r, M_OAKLEAF)
        let s = -r
        if (k % 2 == 1) s = r
        const g = cRand(-5, 5)
        cBox(g, 0, s, g + 1, 3, s, "air")
        // dead end inside this ring
        cBox(g + 4, 0, s, g + 4, 3, s + Math.sign(-s) * 3, M_OAKLEAF)
        cSet(-r + 2, 0, r - 2, "flowering_azalea")
        cLamp(r - 2, 0, r - 2)
    }
    cFountain(0, 0)
}
function cMarket() {
    cBox(-31, -1, -31, 31, -1, 31, M_SAND)
    cBox(-31, -1, -2, 31, -1, 2, M_SPRUCE)
    cBox(-2, -1, -31, 2, -1, 31, M_SPRUCE)
    cFountain(0, 0)
    let i = 0
    for (let x = -28; x < 29; x += 9) {
        for (let z = -27; z < 28; z += 12) {
            if (Math.abs(x + 2) > 9 || Math.abs(z + 2) > 10) {
                cStall(x, z, i)
                i += 1
            }
        }
    }
    for (let s = -30; s < 31; s += 20) {
        cLamp(s, 0, -31)
        cLamp(s, 0, 31)
    }
    for (let k = 0; k < 8; k++) {
        const x = cRand(-29, 29)
        cBox(x, 0, 30, x, cRand(0, 1), 30, "barrel")
    }
}
function cBaths() {
    cBox(-24, -1, -18, 24, 10, 18, M_WHITE)
    cBox(-22, 0, -16, 22, 10, 16, "air")
    cBox(-22, -1, -16, 22, -1, 16, M_SMOOTH)
    for (let x = -24; x < 25; x += 8) {
        cBox(x, 0, -20, x + 1, 9, -19, "quartz_block")
        cBox(x, 0, 19, x + 1, 9, 20, "quartz_block")
        if (x < 24) {
            cBox(x + 3, 2, -18, x + 5, 7, -17, M_BLUEGLASS)
            cBox(x + 3, 2, 17, x + 5, 7, 18, M_BLUEGLASS)
            cBox(x + 4, 0, -9, x + 4, 10, -9, "quartz_block")
            cBox(x + 4, 0, 9, x + 4, 10, 9, "quartz_block")
        }
    }
    cBox(-25, 10, -21, 25, 10, 21, M_SMOOTH)
    cBox(-22, 10, -16, 22, 10, 16, "air")
    cGable(-24, -20, 24, 20, 11, M_WHITE, 12)
    // pools
    cBox(-16, -2, -6, -2, -1, 6, "water")
    cBox(2, -2, -6, 16, -1, 6, "water")
    cBox(-16, -3, -6, 16, -3, 6, "prismarine")
    cSet(-9, -3, 0, "sea_lantern")
    cSet(9, -3, 0, "sea_lantern")
    for (let x = -18; x < 19; x += 12) {
        cBox(x, 11, -19, x, 11, 19, cLog("dark_oak_log", "z"))
        cHang(x, 10, -12)
        cHang(x, 10, 0)
        cHang(x, 10, 12)
    }
    cRoomBig(0, 0, 0, 21, 15, 6)
    cRoomBig(0, 0, 0, 10, 15, 1)
    cBox(-25, 0, -2, -22, 4, 2, "air")
    cBox(22, 0, -2, 25, 4, 2, "air")
    cBox(-2, 0, -18, 2, 4, -16, "air")
    cBox(-2, 0, 16, 2, 4, 18, "air")
    cFlowers(-30, -28, 30, -22, 20)
    cFlowers(-30, 22, 30, 28, 20)
}
function cKeep() {
    cBox(-16, -1, -16, 16, 41, 16, M_BRICK)
    cBox(-17, -1, -17, 17, 4, 17, M_COBBLE)
    cBox(-17, 39, -17, 17, 43, 17, M_BRICK)
    cBox(-15, 42, -15, 15, 43, 15, "air")
    cBox(-15, 41, -15, 15, 41, 15, M_SAND)
    for (let a = -16; a < 16; a += 4) {
        cBox(a, 44, -17, a + 1, 45, -17, M_BRICK)
        cBox(a, 44, 17, a + 1, 45, 17, M_BRICK)
        cBox(-17, 44, a, -17, 45, a + 1, M_BRICK)
        cBox(17, 44, a, 17, 45, a + 1, M_BRICK)
    }
    for (let k = 0; k < 5; k++) {
        const y = k * 8
        cBox(-13, y, -13, 13, y + 6, 13, "air")
        cBox(-13, y - 1, -13, 13, y - 1, 13, M_SPRUCE)
        // four rooms on every floor, with doors between them
        cBox(0, y, -13, 0, y + 6, 13, M_SMOOTH)
        cBox(-13, y, 0, 13, y + 6, 0, M_SMOOTH)
        cBox(0, y, -8, 0, y + 2, -7, "air")
        cBox(0, y, 7, 0, y + 2, 8, "air")
        cBox(-8, y, 0, -7, y + 2, 0, "air")
        cBox(7, y, 0, 8, y + 2, 0, "air")
        for (let sx = -7; sx < 8; sx += 14) {
            for (let sz = -7; sz < 8; sz += 14) {
                cRoom(sx, y, sz, 5, k * 3 + sx + sz + 14)
                cHang(sx, y + 6, sz)
            }
        }
        for (let s = -7; s < 8; s += 14) {
            cBox(s, y + 2, -17, s, y + 4, -14, "glass")
            cBox(s, y + 2, 14, s, y + 4, 17, "glass")
            cBox(-17, y + 2, s, -14, y + 4, s, "glass")
            cBox(14, y + 2, s, 17, y + 4, s, "glass")
        }
    }
    cBox(-1, 0, -13, -1, 41, -13, cLadder(3))
    cBox(-8, 0, -17, -6, 3, -14, "air")
    cBox(6, 0, 14, 8, 3, 17, "air")
    for (let sx = -16; sx < 17; sx += 32) {
        for (let sz = -16; sz < 17; sz += 32) {
            cDisc(sx, sz, 4, -1, 48, M_BRICK)
            cDisc(sx, sz, 5, 44, 49, M_BRICK)
            cCone(sx, sz, 6, 50)
            cBox(sx, 46, sz - 5, sx, 47, sz - 5, "glass")
        }
    }
    cTrebuchet(0, 42, 4)
}
function cPark() {
    cDisc(0, 0, 13, -2, -1, M_SAND)
    cDisc(0, 0, 11, -2, -1, M_MOAT)
    cSet(4, -2, 4, "sea_lantern")
    cBox(-1, 0, -14, 1, 0, 14, M_SPRUCE)
    cBox(-2, 0, -13, -2, 1, 13, M_FENCE)
    cBox(2, 0, -13, 2, 1, 13, M_FENCE)
    for (let i = 0; i < 12; i++) {
        const t = i * 6.28318 / 12 + 0.26
        const x = Math.round(24 * Math.cos(t))
        const z = Math.round(24 * Math.sin(t))
        cSmallTree(x, 0, z, M_OAKLEAF)
    }
    for (let s = -18; s < 19; s += 36) {
        cBench(s - 1, 6)
        cBench(s - 1, -6)
        cLamp(s, 0, 0)
        // statue
        cBox(s - 1, 0, 27, s + 1, 1, 29, M_CHISEL)
        cBox(s, 2, 28, s, 5, 28, "quartz_block")
        cBox(s - 1, 4, 28, s + 1, 4, 28, "quartz_block")
        cSet(s, 6, 28, "gold_block")
    }
    cFlowers(-29, -29, 29, -15, 26)
    cFlowers(-29, 15, 29, 25, 22)
}
function cBarn() {
    cBox(-10, -1, -14, 10, 7, 14, M_SPRUCE)
    cBox(-9, 0, -13, 9, 7, 13, "air")
    for (let z = -14; z < 15; z += 7) {
        cBox(-10, 0, z, -10, 7, z, cLog("dark_oak_log", "y"))
        cBox(10, 0, z, 10, 7, z, cLog("dark_oak_log", "y"))
        if (z < 14) {
            cBox(-10, 3, z + 3, -10, 4, z + 4, "glass")
            cBox(10, 3, z + 3, 10, 4, z + 4, "glass")
            cBox(4, 0, z + 1, 9, 1, z + 1, M_FENCE)
            cBox(8, 0, z + 3, 9, 1, z + 4, "hay_block")
            cSet(5, 0, z + 4, "cauldron")
            cBox(-9, 8, z + 3, 9, 8, z + 3, cLog("dark_oak_log", "x"))
            cHang(0, 7, z + 3)
        }
    }
    cFlip = true
    cGable(-14, -10, 14, 10, 8, M_SPRUCE, 0)
    cFlip = false
    cBox(-2, 0, -14, 2, 4, -14, "air")
    cBox(-2, 0, 14, 2, 4, 14, "air")
    cNook(-9, 0, 13, -1, 1, 2)
    cNook(-9, 0, -13, -1, -1, 4)
    cNook(-9, 0, 2, -1, 1, 2)
    cAnimal(7, -5, "horse")
    cAnimal(7, 10, "horse")
}
function cYard() {
    // soldiers: barracks, archery, tents and a siege engine
    cBox(-30, -1, -30, 30, -1, 30, "gravel")
    cHouseAt(-18, 18, 2)
    for (let x = 4; x < 29; x += 6) {
        cBox(x, 0, 27, x, 1, 27, M_FENCE)
        cSet(x, 2, 27, "target")
        cBox(x - 1, 0, 8, x + 1, 0, 8, "hay_block")
    }
    cTrebuchet(16, 0, -18)
    for (let k = 0; k < 4; k++) cTent(-24 + k * 8, -24, k)
    cSet(-10, 0, -14, "campfire")
    cBench(-12, -11)
    for (let s = -28; s < 29; s += 14) cLamp(s, 0, 0)
}
function cTent(x: number, z: number, i: number) {
    let cloth = M_REDWOOL
    if (i % 2 == 1) cloth = M_BLUEWOOL
    for (let k = 0; k < 3; k++) {
        cBox(x + k, k, z, x + k, k, z + 6, cloth)
        cBox(x + 5 - k, k, z, x + 5 - k, k, z + 6, cloth)
    }
    cBox(x + 2, 3, z, x + 3, 3, z + 6, M_DARK)
    cBox(x + 1, -1, z, x + 4, -1, z + 6, M_SPRUCE)
    cBed(x + 1, 0, z + 4)
    cSet(x + 4, 0, z + 5, "chest")
    cSet(x + 4, 0, z + 4, "lantern")
}
function cLandmark(i: number) {
    if (i == 0) cArena()
    if (i == 1) cMaze()
    if (i == 2) cMarket()
    if (i == 3) cBaths()
    if (i == 4) cKeep()
    if (i == 5) cPark()
    if (i == 6) cYard()
}

// =====================================================================
//  FARMLAND LOTS  (each about 60 x 58, middle at 0,0)
// =====================================================================
function cLotFence(gate: number) {
    cBox(-28, 0, -27, 28, 0, -27, M_FENCE)
    cBox(-28, 0, 27, 28, 0, 27, M_FENCE)
    cBox(-28, 0, -27, -28, 0, 27, M_FENCE)
    cBox(28, 0, -27, 28, 0, 27, M_FENCE)
    cBox(gate, 0, 27, gate + 2, 0, 27, "air")
    cBox(gate, 0, -27, gate + 2, 0, -27, "air")
}
function cWindmill() {
    cDisc(0, 0, 7, -1, 8, M_COBBLE)
    cDisc(0, 0, 6, 9, 22, M_WHITE)
    cDisc(0, 0, 7, 22, 22, M_DARK)
    cDisc(0, 0, 4, 0, 22, "air")
    for (let k = 0; k < 3; k++) {
        cDisc(0, 0, 4, -1 + k * 8, -1 + k * 8, M_SPRUCE)
        cHang(0, 6 + k * 8, 0)
        cNook(-3, k * 8, 2, -1, 1, 2 + k * 3)
        cNook(3, k * 8, 2, 1, 1, 5 - k * 2)
        cBox(-7, 3 + k * 8, 0, -5, 4 + k * 8, 0, "glass")
        cBox(5, 3 + k * 8, 0, 7, 4 + k * 8, 0, "glass")
    }
    cBox(0, 0, 4, 0, 15, 4, cLadder(2))
    cBox(0, 0, -7, 1, 2, -4, "air")
    cCone(0, 0, 7, 23)
    // sails
    cBox(0, 19, -10, 0, 19, -6, cLog("spruce_log", "z"))
    for (let k = 1; k < 13; k++) {
        cSet(k, 19 + k, -10, M_DARK)
        cSet(-k, 19 + k, -10, M_DARK)
        cSet(k, 19 - k, -10, M_DARK)
        cSet(-k, 19 - k, -10, M_DARK)
        if (k > 3) {
            cBox(k + 1, 19 + k, -10, k + 2, 19 + k, -10, "bone_block")
            cBox(-k, 20 + k, -10, -k, 21 + k, -10, "bone_block")
            cBox(-k - 2, 19 - k, -10, -k - 1, 19 - k, -10, "bone_block")
            cBox(k, 17 - k, -10, k, 18 - k, -10, "bone_block")
        }
    }
}
function cLot(kind: number) {
    if (kind == 0 && cXmas) {   // Christmas tree farm
        cLotFence(0)
        for (let x = -22; x < 23; x += 11) {
            for (let z = -20; z < 21; z += 10) {
                if (x == 0) continue
                cBox(x - 1, 1, z, x + 1, 2, z, M_LEAF)
                cBox(x, 1, z - 1, x, 2, z + 1, M_LEAF)
                cBox(x, 0, z, x, 4, z, M_LEAF)
                cSet(x, 5, z, "glowstone")
            }
        }
        cBox(-1, -1, -27, 2, -1, 27, "gravel")
        cPresent(5, 0, 24, 0)
        cPresent(9, 0, 24, 1)
    } else if (kind == 0) {     // wheat farm
        cLotFence(0)
        for (let z = -24; z < 20; z += 9) {
            cBox(-25, -1, z, 25, -1, z + 6, 'farmland ["moisturized_amount"=7]')
            cBox(-25, -1, z + 3, 25, -1, z + 3, "water")
            let crop = 'wheat ["growth"=7]'
            if (z == -15) crop = 'carrots ["growth"=7]'
            if (z == 3) crop = 'potatoes ["growth"=7]'
            cBox(-25, 0, z, 25, 0, z + 2, crop)
            cBox(-25, 0, z + 4, 25, 0, z + 6, crop)
        }
        cBox(0, -1, -27, 2, 0, 27, "air")
        cBox(0, -1, -27, 2, -1, 27, "gravel")
        cBox(-12, 0, 24, -12, 1, 24, M_FENCE)
        cSet(-12, 2, 24, "hay_block")
        cSet(-12, 3, 24, "pumpkin")
        cLamp(4, 0, 24)
        cLamp(4, 0, -25)
        cBox(18, 0, 22, 22, 1, 25, "hay_block")
    } else if (kind == 1) {     // forest
        for (let i = 0; i < 9; i++) {
            const x = -20 + (i % 3) * 20 + cRand(-5, 5)
            const z = -18 + Math.floor(i / 3) * 18 + cRand(-4, 4)
            if (i % 3 == 1) cTree(x, 0, z)
            else cSmallTree(x, 0, z, M_OAKLEAF)
        }
        cFlowers(-27, -27, 27, 27, 10)
        cBox(8, 0, 7, 10, 1, 8, "mossy_cobblestone")
        cSet(-9, 0, 8, "red_mushroom")
        cSet(-10, 0, 10, "brown_mushroom")
    } else if (kind == 2) {     // farm house with garden and well
        cLotFence(-1)
        cHouseAt(-12, -8, 5 + Math.abs(mX) % 4)
        cWell(14, -14)
        cBox(8, -1, 8, 22, -1, 20, 'farmland ["moisturized_amount"=7]')
        cBox(8, -1, 14, 22, -1, 14, "water")
        cBox(8, 0, 8, 22, 0, 13, 'beetroot ["growth"=7]')
        cBox(8, 0, 15, 22, 0, 20, 'carrots ["growth"=7]')
        for (let x = -22; x < 0; x += 9) cSmallTree(x, 0, 18, M_OAKLEAF)
        cFlowers(-26, 6, 4, 12, 12)
        cAnimal(4, 6, "chicken")
        cAnimal(5, 3, "chicken")
        cLamp(0, 0, 0)
        cBench(2, -14)
    } else if (kind == 3) {     // windmill
        cWindmill()
        for (let s = -20; s < 21; s += 40) {
            cBox(s - 5, -1, -20, s + 5, -1, 20, 'farmland ["moisturized_amount"=7]')
            cBox(s, -1, -20, s, -1, 20, "water")
            cBox(s - 5, 0, -20, s - 1, 0, 20, 'wheat ["growth"=7]')
            cBox(s + 1, 0, -20, s + 5, 0, 20, 'wheat ["growth"=7]')
        }
        cBox(-2, 0, 14, 2, 1, 16, "hay_block")
        cLamp(3, 0, -12)
    } else if (kind == 4) {     // fishing lake
        cDisc(0, 0, 25, -2, -1, "sand")
        cDisc(0, 0, 23, -2, -1, M_MOAT)
        cDisc(9, -9, 4, -2, -1, M_GRASS)
        cSmallTree(9, 0, -9, M_OAKLEAF)
        cBox(-1, 0, 8, 1, 0, 25, M_SPRUCE)
        cBox(-4, 0, 6, 4, 0, 9, M_SPRUCE)
        for (let s = -4; s < 5; s += 8) {
            cBox(s, -2, 6, s, 1, 6, M_FENCE)
            cSet(s, 2, 6, "lantern")
        }
        cBox(-3, 1, 8, -3, 2, 8, "barrel")
        if (!cXmas) for (let i = 0; i < 8; i++) cSet(cRand(-14, 0), 0, cRand(-14, 2), "waterlily")
        cBench(8, 25)
        cSet(-12, -2, 0, "sea_lantern")
    } else if (kind == 5) {     // animals and barn
        cLotFence(-6)
        cMoveFlat(-14, -8)
        cBarn()
        cMoveFlat(14, 8)
        const herd = ["cow", "sheep", "pig", "cow", "sheep", "chicken"]
        for (let i = 0; i < 6; i++) cAnimal(4 + i * 3, 8 - i * 3, herd[i])
        cBox(14, -1, 16, 20, -1, 20, "water")
        cSmallTree(20, 0, -16, M_OAKLEAF)
        cBox(4, 0, 20, 7, 1, 22, "hay_block")
    } else if (kind == 6) {     // orchard
        cLotFence(0)
        for (let x = -20; x < 21; x += 10) {
            for (let z = -18; z < 19; z += 12) {
                if (x != 0) cSmallTree(x, 0, z, M_OAKLEAF)
            }
        }
        cBox(-1, -1, -27, 3, -1, 27, "gravel")
        cBox(4, 0, 24, 5, 1, 24, "barrel")
        cLamp(4, 0, 0)
        cBench(-5, 23)
    } else if (kind == 7) {     // army camp
        cDisc(0, 0, 22, -1, -1, "gravel")
        for (let k = 0; k < 4; k++) {
            cTent(-18 + k * 10, -18, k)
            if (k != 1) cTent(-18 + k * 10, 10, k + 1)
        }
        cSet(0, 0, 0, "campfire")
        cBench(-1, 3)
        cTrebuchet(16, 0, 0)
        cBox(-18, 0, 0, -17, 1, 1, "barrel")
        cNook(-16, 0, 5, -1, 1, 8)
    } else if (kind == 8) {     // ancient stone circle
        cDisc(0, 0, 15, -1, -1, M_MOSS)
        for (let i = 0; i < 12; i++) {
            const t = i * 6.28318 / 12
            const x = Math.round(14 * Math.cos(t))
            const z = Math.round(14 * Math.sin(t))
            cBox(x, 0, z, x + 1, 4 + i % 3, z + 1, M_ANDESITE)
        }
        cBox(-2, 0, -2, 2, 0, 2, M_CHISEL)
        cSet(0, 1, 0, "amethyst_block")
        cSet(0, 2, 0, "soul_lantern")
        cFlowers(-26, -26, 26, -17, 16)
        cFlowers(-26, 17, 26, 26, 16)
        cTree(-22, 0, 10)
        cTree(22, 0, -10)
    } else {                    // vineyard with a lookout tower
        for (let x = -26; x < 27; x += 4) {
            if (Math.abs(x) > 13) {
                cBox(x, 0, -24, x, 1, 24, M_FENCE)
                cBox(x, 2, -24, x, 2, 24, M_OAKLEAF)
            }
        }
        cTower(0, 0, 9, -1, 2, 0, 0, 2, 0, false)
        cFlowers(-11, 14, 11, 24, 10)
    }
}
// the house is drawn for a floor at y 6, so it is lowered to street level here
function cHouseAt(x: number, z: number, kind: number) {
    mY -= 6
    cHouse(x - 6, z - 6, x + 6, z + 6, 1, kind)
    mY += 6
}
function cMoveFlat(dx: number, dz: number) {
    pX = dx
    pZ = dz
    cSpin(mQ)
    mX += pX
    mZ += pZ
}

// =====================================================================
//  THE WHOLE FORTRESS  (middle at 0,0; every piece is cut to the section)
// =====================================================================
// the citadel in the middle keeps its own measurements
function cCitadel() {
    cMove(0, 0, -141, 0)
    if (!cSeen(-124, 3, 124, 262)) return
    if (cSeen(-122, 24, 122, 258)) cRock()
    if (cSeen(-26, 3, 26, 50)) cBridge()
    cWalls()
    if (cSeen(-28, 40, 28, 73)) cGate()
    if (cSeen(-106, 38, 106, 82)) cCornersFront()
    if (cSeen(-106, 200, 106, 246)) cCornersBack()
    if (cSeen(-100, 125, 100, 157)) cSideTowers()
    if (cSeen(-80, 66, 80, 216)) cVillage()
    if (cSeen(-58, 112, 58, 217)) cTerrace()
    if (cSeen(-50, 146, 2, 186)) cGreatHall()
    if (cSeen(-5, 124, 50, 184)) cDome()
    if (cSeen(-46, 188, -2, 210)) cChapel()
    cKingTower()
}
// one whole ring of walls with towers and four gates
function cRing(h: number, t1: number, t2: number, r: number, n: number) {
    for (let q = 0; q < 4; q++) {
        sQ = q
        cMove(0, -6, 0, 0)
        if (cSeen(-h - 22, -h - 24, h + 22, -h + 22)) {
            cCurtain(-h, -14, -h, -1)
            cCurtain(14, h, -h, -1)
            const spots = [-t2, -t1, t1, t2]
            for (let i = 0; i < 4; i++) {
                if (i == 1 && t1 == t2) continue
                if (i == 2 && t1 == t2) continue
                if (cSeen(spots[i] - 16, -h - 16, spots[i] + 16, -h + 16)) cTower(spots[i], -h, 11, 5, 4, 1, 1, 2, 0, false)
            }
            if (cSeen(-h - 22, -h - 22, -h + 22, -h + 22)) cTower(-h, -h, r, 5, n, 1, 0, 1, 0, true)
            cMove(0, -6, -h - 60, 0)
            if (cSeen(-28, 40, 28, 73)) cGate()
        }
    }
    sQ = 0
}
function cCitySide(q: number) {
    sQ = q
    cMove(0, 0, 0, 0)
    // streets
    cBox(-6, -1, -496, 6, -1, -133, M_SAND)
    cBox(-2, -1, -496, 2, -1, -133, M_SPRUCE)
    cBox(-284, -1, -283, 283, -1, -273, M_SAND)
    cBox(-200, -1, -209, 130, -1, -201, M_SAND)
    cBox(-141, -1, -141, 140, -1, -133, M_SAND)
    cBox(-203, -1, -272, -198, -1, -133, M_SAND)
    cBox(57, -1, -272, 61, -1, -142, M_SAND)
    cBox(-494, -1, -433, 300, -1, -431, "gravel")
    cBox(-494, -1, -369, 300, -1, -367, "gravel")
    for (let z = -488; z < -135; z += 18) {
        if (z < -312 || z > -276) {
            cLamp(-8, 0, z)
            cLamp(8, 0, z)
        }
    }
    for (let x = -192; x < 56; x += 24) {
        if (Math.abs(x) > 10) {
            cLamp(x, 0, -210)
            cLamp(x, 0, -272)
            cLamp(x, 0, -142)
        }
    }
    // houses in four rows, with gardens behind them
    const hx = [-180, -156, -132, -108, -84, -60, -36, 24, 46]
    const hz = [-262, -220, -190, -152]
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 4; j++) {
            let turn = 3
            if (j % 2 == 1) turn = 1
            cMove(hx[i], -6, hz[j], turn)
            if (cSeen(-9, -9, 9, 9)) cHouse(-6, -6, 6, 6, 1, i * 3 + j * 5 + q)
        }
        for (let j = 0; j < 2; j++) {
            cMove(hx[i], 0, -241 + j * 70, 0)
            if (cSeen(-10, -9, 10, 9)) {
                if ((i + j) % 3 == 0) {
                    cWell(0, 0)
                    cFlowers(-8, 4, 8, 7, 8)
                } else if ((i + j) % 3 == 1) {
                    cBox(-6, -1, -5, 6, -1, 5, 'farmland ["moisturized_amount"=7]')
                    cBox(-6, -1, 0, 6, -1, 0, "water")
                    cBox(-6, 0, -5, 6, 0, -1, 'carrots ["growth"=7]')
                    cBox(-6, 0, 1, 6, 0, 5, 'beetroot ["growth"=7]')
                    cSet(8, 0, 0, "composter")
                } else {
                    cSmallTree(-5, 0, 0, M_OAKLEAF)
                    cSmallTree(5, 0, 3, M_OAKLEAF)
                    cBench(-1, 0)
                    cFlowers(-8, -6, 8, -3, 6)
                }
            }
        }
    }
    // four big buildings on every side of the city
    const big = [0, 10, 1, 4, 2, 11, 3, 5, 6, 12, 2, 5, 4, 1, 3, 6]
    const bx = [-240, -240, 95, 95]
    const bz = [-238, -168, -238, -172]
    for (let i = 0; i < 4; i++) {
        const kind = big[q * 4 + i]
        if (kind > 9 || kind == 3 || kind == 4) {
            // gardens around the tall buildings
            cMove(bx[i], 0, bz[i], 0)
            if (cSeen(-34, -34, 34, 34)) {
                for (let s = -29; s < 30; s += 58) {
                    cSmallTree(s, 0, -24, M_OAKLEAF)
                    cSmallTree(s, 0, 0, M_OAKLEAF)
                    cSmallTree(s, 0, 24, M_OAKLEAF)
                    cLamp(s, 0, -12)
                    cLamp(s, 0, 12)
                    cBench(s - 1, 6)
                }
                cFlowers(-30, -29, 30, 29, 60)
            }
        }
        if (kind < 10) {
            cMove(bx[i], 0, bz[i], 0)
            if (cSeen(-34, -34, 34, 34)) cLandmark(kind)
        } else if (kind == 10) {    // guild hall
            cMove(bx[i] + 24, -14, bz[i] - 166, 0)
            if (cSeen(-50, 146, 2, 186)) cGreatHall()
        } else if (kind == 11) {    // cathedral
            cMove(bx[i] + 24, -14, bz[i] - 200, 0)
            if (cSeen(-46, 188, -2, 210)) cChapel()
        } else {                    // academy
            cMove(bx[i] - 24, -14, bz[i] - 155, 0)
            if (cSeen(-5, 124, 50, 184)) cDome()
        }
    }
    // farmland between the two ring walls
    const lots = [1, 0, 2, 5, 6, 0, 2, 1, 4, 3, 0,
        9, 4, 0, 3, 1, 7, 0, 2, 0, 6, 1,
        1, 2, 8, 0, 5, 4, 1, 0, 2, 9, 3]
    for (let i = 0; i < 33; i++) {
        const col = i % 11
        let x = -460 + col * 65
        if (col > 6) x = 42 + (col - 7) * 65
        cMove(x, 0, -464 + Math.floor(i / 11) * 64, 0)
        if (cSeen(-31, -31, 31, 31)) {
            cLot(lots[(i + q * 7) % 33])
            // wild flowers and bushes along the paths
            cFlowers(-29, 28, 29, 29, 5)
            cFlowers(-29, -29, 29, -28, 5)
            cSet(cRand(-29, 29), 0, 29, "flowering_azalea")
            cSet(cRand(-29, 29), 0, -29, "azalea")
            cBox(-30, 0, 4, -30, 0, 5, "mossy_cobblestone")
        }
    }
    sQ = 0
}
function cOuterMoat(q: number) {
    sQ = q
    cMove(0, 0, 0, 0)
    cBox(-546, -2, -546, 519, -1, -520, M_MOAT)
    cBox(-547, -1, -547, 520, -1, -547, M_COBBLE)
    cBox(-519, -1, -519, 519, -1, -519, M_COBBLE)
    cBox(-8, -2, -548, 8, -1, -510, M_BRICK)
    cBox(-6, -1, -552, 6, -1, -496, M_SAND)
    cBox(-2, -1, -552, 2, -1, -496, M_SPRUCE)
    for (let s = -8; s < 9; s += 16) {
        cBox(s, 0, -547, s, 0, -522, M_BRICK)
        for (let z = -546; z < -522; z += 4) cBox(s, 1, z, s, 1, z + 1, M_BRICK)
        for (let z = -547; z < -520; z += 8) {
            cBox(s, 0, z, s, 2, z, M_SMOOTH)
            cSet(s, 3, z, "lantern")
        }
        cBox(s - 1, 0, -551, s + 1, 4, -549, M_BRICK)
        cSet(s, 5, -550, "campfire")
    }
    sQ = 0
}

// the middle-sized castle: citadel, a ring of town houses and one ring of walls
function cMidSide(q: number) {
    sQ = q
    cMove(0, 0, 0, 0)
    cBox(-6, -1, -258, 6, -1, -133, M_SAND)
    cBox(-2, -1, -258, 2, -1, -133, M_SPRUCE)
    cBox(-229, -1, -229, 229, -1, -218, M_SAND)
    cBox(-141, -1, -141, 140, -1, -133, M_SAND)
    cBox(-137, -1, -218, -133, -1, -141, M_SAND)
    cBox(133, -1, -218, 137, -1, -141, M_SAND)
    for (let z = -212; z < -140; z += 18) {
        cLamp(-8, 0, z)
        cLamp(8, 0, z)
    }
    for (let x = -120; x < 121; x += 24) {
        cLamp(x + 12, 0, -217)
        cLamp(x + 12, 0, -142)
    }
    const hx = [-118, -94, -70, -46, -22, 24, 48, 72, 96, 119]
    for (let i = 0; i < 10; i++) {
        cMove(hx[i], -6, -206, 3)
        if (cSeen(-9, -9, 9, 9)) cHouse(-6, -6, 6, 6, 1, i * 3 + q)
        cMove(hx[i], -6, -153, 1)
        if (cSeen(-9, -9, 9, 9)) cHouse(-6, -6, 6, 6, 1, i * 3 + 5 + q)
        cMove(hx[i], 0, -180, 0)
        if (cSeen(-10, -14, 10, 14)) {
            if (i % 3 == 0) cWell(0, 0)
            else if (i % 3 == 1) {
                cSmallTree(-5, 0, -8, M_OAKLEAF)
                cSmallTree(5, 0, 6, M_OAKLEAF)
                cBench(-1, 0)
            } else {
                cSmallTree(0, 0, 8, M_OAKLEAF)
                cBox(-6, 0, -6, -5, 1, -4, "hay_block")
                cSet(6, 0, -6, "composter")
            }
            cFlowers(-9, -13, 9, 13, 12)
        }
    }
    const big = [2, 0, 4, 1]
    cMove(-178, 0, -178, 0)
    if (cSeen(-37, -37, 37, 37)) {
        cLandmark(big[q])
        for (let s = -35; s < 36; s += 70) {
            cSmallTree(s, 0, -20, M_OAKLEAF)
            cSmallTree(s, 0, 20, M_OAKLEAF)
        }
    }
    sQ = 0
}

// =====================================================================
//  THE LODGE  (middle-sized house)
// =====================================================================
// window in a wall that runs along X (glass x..x+2, rows yb..yb+2)
function hWinX(x: number, z: number, yb: number) {
    cBox(x - 1, yb - 1, z, x + 3, yb - 1, z, M_DARK)
    cBox(x - 1, yb + 3, z, x + 3, yb + 3, z, M_DARK)
    cBox(x, yb, z, x + 2, yb + 2, z, "glass_pane")
}
// window in a wall that runs along Z (glass z..z+w-1)
function hWinZ(x: number, z: number, yb: number, w: number) {
    cBox(x, yb - 1, z - 1, x, yb - 1, z + w, M_DARK)
    cBox(x, yb + 3, z - 1, x, yb + 3, z + w, M_DARK)
    cBox(x, yb, z, x, yb + 2, z + w - 1, "glass_pane")
}
function hPlanter(x: number, y: number, z: number, tall: boolean) {
    cSet(x, y, z, "moss_block")
    cSet(x, y + 1, z, "flowering_azalea")
    if (tall) {
        cSet(x, y + 2, z, 'azalea_leaves ["persistent_bit"=true]')
        cSet(x, y + 3, z, 'azalea_leaves_flowered ["persistent_bit"=true]')
    }
}
function hInRange(v: number, lo: number, hi: number): boolean {
    return !(v < lo) && !(v > hi)
}

// =====================================================================
//  SITE
// =====================================================================

function hTerrace() {
    cBox(-3, 0, -6, 65, 1, 26, M_BRICK)
    cBox(-2, 1, -5, 64, 1, 25, "smooth_stone")
    for (let i = 0; i < 45; i++) {
        cSet(cRand(-3, 65), cRand(0, 1), -6, M_MOSS)
    }
    // grand front steps with lamp posts
    cBox(27, 0, -7, 35, 0, -7, cStair("stone_brick_stairs", D_SOUTH))
    cBox(27, -1, -8, 35, -1, -8, "smooth_stone")
    cBox(26, 0, -7, 26, 1, -7, M_BRICK)
    cBox(36, 0, -7, 36, 1, -7, M_BRICK)
    cSet(26, 2, -7, "lantern")
    cSet(36, 2, -7, "lantern")
    // reflecting pool on the right side of the terrace
    cBox(48, -1, -4, 58, -1, -2, "prismarine")
    cBox(48, 0, -4, 58, 1, -2, "water")
    cSet(48, -1, -4, "sea_lantern")
    cSet(58, -1, -2, "sea_lantern")
    cSet(53, -1, -3, "sea_lantern")
}

// =====================================================================
//  WINGS  (left: x 0..24, right: x 38..62)
// =====================================================================
function hWing(a: number, b: number, left: boolean) {
    let outer = b
    let out = 1
    if (left) {
        outer = a
        out = -1
    }

    // floors
    cBox(a + 1, 1, 7, b - 1, 1, 17, M_SPRUCE)
    // ground floor shell
    cBox(a, 2, 6, b, 6, 18, "oak_planks")
    cBox(a, 2, 6, b, 2, 18, M_BRICK)
    cBox(a + 1, 2, 7, b - 1, 6, 17, "air")
    // floor band + upstairs floor (also the porch ceiling)
    cBox(a, 7, 0, b, 7, 18, M_DARK)
    cBox(a + 1, 7, 3, b - 1, 7, 17, M_SPRUCE)
    // upstairs shell
    cBox(a, 8, 2, b, 12, 18, "oak_planks")
    cBox(a + 1, 8, 3, b - 1, 12, 17, "air")

    // timber frame posts
    for (let x = a; x < b + 1; x += 6) {
        cBox(x, 2, 6, x, 6, 6, cLog("stripped_dark_oak_log", "y"))
        cBox(x, 2, 18, x, 6, 18, cLog("stripped_dark_oak_log", "y"))
        cBox(x, 8, 2, x, 12, 2, cLog("stripped_dark_oak_log", "y"))
        cBox(x, 8, 18, x, 12, 18, cLog("stripped_dark_oak_log", "y"))
    }
    cBox(outer, 2, 12, outer, 6, 12, cLog("stripped_dark_oak_log", "y"))
    cBox(outer, 8, 10, outer, 12, 10, cLog("stripped_dark_oak_log", "y"))

    // windows + front door
    let doorBay = 2
    if (left) doorBay = 1
    for (let i = 0; i < 4; i++) {
        const x = a + 6 * i + 2
        if (i == doorBay) {
            cBox(x - 1, 2, 6, x + 3, 6, 6, M_DARK)
            cBox(x, 2, 6, x + 2, 4, 6, "air")
            cBox(x, 5, 6, x + 2, 5, 6, "glass_pane")
        } else {
            hWinX(x, 6, 3)
        }
        hWinX(x, 2, 9)
        hWinX(x, 18, 3)
        hWinX(x, 18, 9)
    }
    hWinZ(outer, 7, 3, 2)
    hWinZ(outer, 15, 3, 2)
    hWinZ(outer, 4, 9, 3)
    hWinZ(outer, 14, 9, 3)

    // porch pillars with carved brackets
    let i0 = 1
    let i1 = 4
    if (left) {
        i0 = 0
        i1 = 3
    }
    for (let i = i0; i < i1 + 1; i++) {
        const x = a + 6 * i
        cSet(x, 2, 0, M_BRICK)
        cBox(x, 3, 0, x, 6, 0, cLog("stripped_oak_log", "y"))
        if (x > a) cSet(x - 1, 6, 0, cStairUp("spruce_stairs", D_EAST))
        if (x < b) cSet(x + 1, 6, 0, cStairUp("spruce_stairs", D_WEST))
    }

    // slate skirt roof around the first floor
    let sx1 = a + 1
    let sx2 = b + 1
    let sideDir = D_WEST
    if (left) {
        sx1 = a - 1
        sx2 = b - 1
        sideDir = D_EAST
    }
    cBox(sx1, 7, -1, sx2, 7, -1, cStair(M_SLATE, D_SOUTH))
    cBox(sx1, 8, 0, sx2, 8, 0, cStair(M_SLATE, D_SOUTH))
    cBox(sx1, 8, 1, sx2, 8, 1, M_SLATETOP)
    cBox(outer + out, 7, -1, outer + out, 7, 19, cStair(M_SLATE, sideDir))
    cBox(sx1, 7, 19, sx2, 7, 19, cStair(M_SLATE, D_NORTH))

    // lanterns: porch ceiling + under the top eave
    for (let x = a + 3; x < b; x += 6) cSet(x, 6, 3, 'lantern ["hanging"=true]')
    for (let x = a + 6; x < b; x += 6) cSet(x, 12, 1, 'lantern ["hanging"=true]')

    // hip roof (meets the great hall roof on the inner side,
    // kept lower than the great hall so the center gable stands out)
    for (let k = 0; k < 7; k++) {
        const y = 13 + k
        let xo = 63 - k
        let xi = 42 - k
        if (k < 3) xi = 39
        if (left) {
            xo = -1 + k
            xi = 20 + k
            if (k < 3) xi = 23
        }
        const x1 = Math.min(xo, xi)
        const x2 = Math.max(xo, xi)
        cBox(x1, y, 1 + k, x2, y, 1 + k, cStair(M_SLATE, D_SOUTH))
        cBox(x1, y, 19 - k, x2, y, 19 - k, cStair(M_SLATE, D_NORTH))
        cBox(xo, y, 2 + k, xo, y, 18 - k, cStair(M_SLATE, sideDir))
    }
    if (left) {
        cBox(6, 19, 8, 26, 19, 12, M_SLATETOP)
        cBox(7, 20, 9, 26, 20, 11, M_SLATETOP)
    } else {
        cBox(36, 19, 8, 56, 19, 12, M_SLATETOP)
        cBox(36, 20, 9, 55, 20, 11, M_SLATETOP)
    }

    // porch bench + planters
    if (left) {
        cBox(2, 2, 5, 4, 2, 5, cStair("spruce_stairs", D_SOUTH))
        hPlanter(1, 1, 4, false)
        hPlanter(5, 1, 4, false)
    } else {
        cBox(58, 2, 5, 60, 2, 5, cStair("spruce_stairs", D_SOUTH))
        hPlanter(61, 1, 4, false)
        hPlanter(57, 1, 4, false)
    }
}

// =====================================================================
//  GREAT HALL  (x 24..38, z 4..24) with the big timber gable
// =====================================================================
function hGreatHall() {
    cBox(25, 1, 5, 37, 1, 23, M_SPRUCE)
    cBox(24, 2, 4, 38, 16, 24, "oak_planks")
    cBox(24, 2, 4, 38, 2, 24, M_BRICK)
    cBox(25, 2, 5, 37, 16, 23, "air")
    for (let z = 4; z < 25; z += 5) {
        cBox(24, 2, z, 24, 16, z, cLog("stripped_dark_oak_log", "y"))
        cBox(38, 2, z, 38, 16, z, cLog("stripped_dark_oak_log", "y"))
    }

    // two-story glass front with dark timber mullions
    cBox(26, 3, 4, 36, 14, 4, "glass_pane")
    cBox(26, 2, 4, 26, 15, 4, cLog("dark_oak_log", "y"))
    cBox(29, 2, 4, 29, 15, 4, cLog("dark_oak_log", "y"))
    cBox(33, 2, 4, 33, 15, 4, cLog("dark_oak_log", "y"))
    cBox(36, 2, 4, 36, 15, 4, cLog("dark_oak_log", "y"))
    cBox(26, 6, 4, 36, 6, 4, cLog("dark_oak_log", "x"))
    cBox(26, 11, 4, 36, 11, 4, cLog("dark_oak_log", "x"))
    cBox(26, 15, 4, 36, 15, 4, cLog("dark_oak_log", "x"))
    cBox(30, 2, 4, 32, 5, 4, "air")             // grand doorway

    // side + back windows
    hWinZ(24, 20, 3, 3)
    hWinZ(24, 20, 10, 3)
    hWinZ(38, 20, 3, 3)
    hWinZ(38, 20, 10, 3)
    hWinX(25, 24, 4)
    hWinX(35, 24, 4)
    hWinX(25, 24, 10)
    hWinX(35, 24, 10)

    // gable triangles
    for (let j = 0; j < 8; j++) {
        cBox(24 + j, 16 + j, 4, 38 - j, 16 + j, 4, "oak_planks")
        cBox(24 + j, 16 + j, 24, 38 - j, 16 + j, 24, "oak_planks")
    }
    cBox(24, 16, 4, 38, 16, 4, cLog("stripped_spruce_log", "x"))
    cBox(30, 18, 4, 32, 20, 4, "glass_pane")
    cSet(29, 19, 4, "glass_pane")
    cSet(33, 19, 4, "glass_pane")
    cSet(31, 17, 4, "glass_pane")
    cSet(31, 21, 4, "glass_pane")

    // main gable roof, overhanging the front porch
    for (let j = 0; j < 8; j++) {
        cBox(23 + j, 16 + j, -3, 23 + j, 16 + j, 25, cStair(M_SLATE, D_EAST))
        cBox(39 - j, 16 + j, -3, 39 - j, 16 + j, 25, cStair(M_SLATE, D_WEST))
    }
    for (let j = 1; j < 7; j++) {
        cBox(24 + j, 16 + j, 5, 38 - j, 16 + j, 23, "air")
    }
    cBox(31, 23, -3, 31, 23, 25, M_SLATETOP)
    cBox(31, 24, -3, 31, 24, 25, M_SLATETOP)
    // decorative upside-down stairs along the front gable edge
    for (let j = 0; j < 8; j++) {
        cSet(23 + j, 15 + j, -3, cStairUp(M_SLATE, D_WEST))
        cSet(39 - j, 15 + j, -3, cStairUp(M_SLATE, D_EAST))
    }

    // big stone pillars holding the porch
    cBox(22, 2, -3, 24, 14, -2, M_BRICK)
    cBox(38, 2, -3, 40, 14, -2, M_BRICK)
    cBox(22, 2, -3, 24, 2, -2, M_SMOOTH)
    cBox(38, 2, -3, 40, 2, -2, M_SMOOTH)
    cBox(22, 14, -3, 24, 14, -2, M_CHISEL)
    cBox(38, 14, -3, 40, 14, -2, M_CHISEL)
    for (let i = 0; i < 10; i++) {
        cSet(cRand(22, 24), cRand(3, 13), -3, M_MOSS)
        cSet(cRand(38, 40), cRand(3, 13), -3, M_MOSS)
    }
    cBox(23, 4, -4, 23, 12, -4, "polished_deepslate")   // inset stripes
    cBox(39, 4, -4, 39, 12, -4, "polished_deepslate")

    // exposed timber trusses (porch + inside)
    const trussZ = [-3, 0, 9, 14, 19]
    for (let t = 0; t < trussZ.length; t++) {
        const z = trussZ[t]
        let xa = 25
        let xb = 37
        if (z < 4) {
            xa = 23
            xb = 39
        }
        cBox(xa, 15, z, xb, 15, z, cLog("stripped_spruce_log", "x"))
        cBox(31, 16, z, 31, 22, z, cLog("stripped_spruce_log", "y"))
        cBox(27, 16, z, 27, 19, z, cLog("stripped_spruce_log", "y"))
        cBox(35, 16, z, 35, 19, z, cLog("stripped_spruce_log", "y"))
    }
    cBox(24, 15, -3, 24, 15, 3, cLog("stripped_spruce_log", "z"))
    cBox(38, 15, -3, 38, 15, 3, cLog("stripped_spruce_log", "z"))
    cBox(31, 22, -3, 31, 22, 23, cLog("stripped_spruce_log", "z"))
    for (let t = 0; t < trussZ.length; t++) {
        cSet(27, 14, trussZ[t], 'lantern ["hanging"=true]')
        cSet(31, 14, trussZ[t], 'lantern ["hanging"=true]')
        cSet(35, 14, trussZ[t], 'lantern ["hanging"=true]')
    }

    // porch planters by the door (tall topiaries)
    hPlanter(27, 1, 2, true)
    hPlanter(35, 1, 2, true)
}

// =====================================================================
//  CHIMNEYS
// =====================================================================
function hChimneys() {
    // left wing (outside west wall)
    cBox(-3, 0, 10, -1, 24, 13, M_BRICK)
    cBox(-3, 0, 10, -1, 5, 13, "cobblestone")
    cBox(-3, 25, 10, -1, 25, 13, M_SMOOTH)
    cSet(-2, 26, 11, "campfire")
    // right wing (outside east wall)
    cBox(63, 0, 10, 65, 26, 13, M_BRICK)
    cBox(63, 0, 10, 65, 5, 13, "cobblestone")
    cBox(63, 27, 10, 65, 27, 13, M_SMOOTH)
    cSet(64, 28, 12, "campfire")
    // great hall (through the back wall)
    cBox(29, 0, 24, 33, 28, 26, M_BRICK)
    cBox(29, 0, 24, 33, 5, 26, "cobblestone")
    cBox(29, 29, 24, 33, 29, 26, M_SMOOTH)
    cSet(31, 30, 25, "campfire")
    for (let i = 0; i < 12; i++) {
        cSet(cRand(29, 33), cRand(6, 28), 26, M_MOSS)
        cSet(-3, cRand(6, 24), cRand(10, 13), M_MOSS)
        cSet(65, cRand(6, 26), cRand(10, 13), M_MOSS)
    }
}

// =====================================================================
//  INTERIORS
// =====================================================================
function hHallInside() {
    // fireplace
    cBox(28, 2, 23, 34, 9, 23, M_BRICK)
    cBox(30, 2, 23, 32, 4, 25, "air")
    cBox(30, 2, 25, 32, 2, 25, "campfire")
    cBox(28, 5, 22, 34, 5, 22, cTop())
    cSet(29, 6, 22, "lantern")
    cSet(33, 6, 22, "lantern")
    // rug + sofas around the fire
    cBox(27, 2, 15, 35, 2, 21, "red_carpet")
    cBox(28, 2, 16, 34, 2, 16, cStair("spruce_stairs", D_NORTH))
    cBox(27, 2, 17, 27, 2, 20, cStair("spruce_stairs", D_WEST))
    cBox(35, 2, 17, 35, 2, 20, cStair("spruce_stairs", D_EAST))
    cBox(30, 2, 18, 32, 2, 19, cTop())
    // bookshelf walls
    cBox(25, 2, 6, 25, 6, 10, "bookshelf")
    cBox(25, 2, 15, 25, 6, 18, "bookshelf")
    cBox(37, 2, 6, 37, 6, 10, "bookshelf")
    cBox(37, 2, 15, 37, 6, 18, "bookshelf")
    // doorways to the wings (ground + upstairs balcony)
    cBox(24, 2, 12, 24, 4, 13, "air")
    cBox(38, 2, 12, 38, 4, 13, "air")
    cBox(24, 8, 6, 24, 9, 7, "air")
    cBox(38, 8, 6, 38, 9, 7, "air")
    // mezzanine balcony over the entrance
    cBox(25, 7, 5, 37, 7, 8, M_SPRUCE)
    cBox(25, 8, 8, 37, 8, 8, M_FENCE)
    cSet(28, 8, 5, "bookshelf")
    cSet(34, 8, 5, "bookshelf")
    cSet(31, 8, 5, "lectern")
    // entrance rug + plants
    cBox(29, 2, 5, 33, 2, 10, "brown_carpet")
    hPlanter(26, 1, 22, true)
    hPlanter(36, 1, 22, true)
    hPlanter(26, 1, 11, false)
    hPlanter(36, 1, 11, false)
}

function hLeftInside() {
    // ---- ground floor: kitchen + dining ----
    // fireplace on the west wall, into the chimney
    cBox(1, 2, 10, 2, 5, 13, M_BRICK)
    cBox(-1, 2, 11, 2, 3, 12, "air")
    cBox(-1, 2, 11, -1, 2, 12, "campfire")
    cBox(3, 5, 10, 3, 5, 13, cTop())
    // kitchen counter along the back wall
    const counter = ["smoker", "furnace", "barrel", "cauldron", "barrel", "crafting_table", "barrel", "barrel"]
    for (let i = 0; i < counter.length; i++) cSet(3 + i, 2, 17, counter[i])
    cSet(10, 3, 17, "lantern")
    // dining table with chairs
    cBox(6, 2, 9, 14, 2, 14, "red_carpet")
    cBox(8, 2, 11, 12, 2, 12, cTop())
    for (let x = 8; x < 13; x += 2) {
        cSet(x, 2, 10, cStair("spruce_stairs", D_NORTH))
        cSet(x, 2, 13, cStair("spruce_stairs", D_SOUTH))
    }
    cSet(7, 2, 11, cStair("spruce_stairs", D_WEST))
    cSet(13, 2, 12, cStair("spruce_stairs", D_EAST))
    cSet(4, 6, 11, 'lantern ["hanging"=true]')
    cSet(10, 6, 11, 'lantern ["hanging"=true]')
    cSet(16, 6, 11, 'lantern ["hanging"=true]')
    cSet(21, 6, 11, 'lantern ["hanging"=true]')
    hPlanter(22, 1, 7, false)
    hPlanter(1, 1, 7, false)
    // staircase up
    for (let s = 0; s < 5; s++) {
        if (s > 0) cBox(14 + s, 2, 16, 14 + s, 1 + s, 17, M_SPRUCE)
        cBox(14 + s, 2 + s, 16, 14 + s, 2 + s, 17, cStair("spruce_stairs", D_EAST))
    }
    cBox(15, 7, 16, 18, 7, 17, "air")
    cBox(14, 8, 15, 18, 8, 15, M_FENCE)
    cBox(14, 8, 16, 14, 8, 17, M_FENCE)

    // ---- upstairs: master bedroom ----
    cBox(2, 8, 11, 8, 8, 15, "white_carpet")
    cBed(4, 8, 16)
    cBed(5, 8, 16)
    cSet(3, 8, 17, "barrel")
    cSet(6, 8, 17, "barrel")
    cSet(3, 9, 17, "lantern")
    cSet(6, 9, 17, "lantern")
    cBox(1, 8, 8, 1, 10, 12, "bookshelf")
    cBox(23, 8, 14, 23, 10, 16, "barrel")       // wardrobe
    cSet(12, 8, 3, "cartography_table")           // desk
    cSet(12, 8, 4, cStair("spruce_stairs", D_SOUTH))
    hPlanter(22, 7, 3, false)
    hPlanter(1, 7, 3, false)
    cSet(6, 18, 10, 'lantern ["hanging"=true]')
    cSet(12, 18, 10, 'lantern ["hanging"=true]')
    cSet(18, 18, 10, 'lantern ["hanging"=true]')
}

function hRightInside() {
    // ---- ground floor: living room ----
    cBox(60, 2, 10, 61, 5, 13, M_BRICK)
    cBox(60, 2, 11, 63, 3, 12, "air")
    cBox(63, 2, 11, 63, 2, 12, "campfire")
    cBox(59, 5, 10, 59, 5, 13, cTop())
    cBox(54, 2, 8, 59, 2, 15, "orange_carpet")
    cBox(55, 2, 10, 55, 2, 13, cStair("spruce_stairs", D_WEST))
    cBox(56, 2, 9, 58, 2, 9, cStair("spruce_stairs", D_NORTH))
    cBox(56, 2, 14, 58, 2, 14, cStair("spruce_stairs", D_SOUTH))
    cBox(57, 2, 11, 57, 2, 12, cTop())
    cBox(39, 2, 7, 39, 5, 10, "bookshelf")
    cBox(39, 2, 15, 39, 5, 17, "bookshelf")
    cSet(41, 2, 7, "jukebox")
    cSet(41, 3, 7, "lantern")
    cSet(44, 6, 11, 'lantern ["hanging"=true]')
    cSet(50, 6, 11, 'lantern ["hanging"=true]')
    cSet(56, 6, 11, 'lantern ["hanging"=true]')
    hPlanter(61, 1, 7, false)
    hPlanter(61, 1, 16, false)
    hPlanter(40, 1, 12, false)
    // staircase up
    for (let s = 0; s < 5; s++) {
        if (s > 0) cBox(48 - s, 2, 16, 48 - s, 1 + s, 17, M_SPRUCE)
        cBox(48 - s, 2 + s, 16, 48 - s, 2 + s, 17, cStair("spruce_stairs", D_WEST))
    }
    cBox(44, 7, 16, 47, 7, 17, "air")
    cBox(44, 8, 15, 48, 8, 15, M_FENCE)
    cBox(48, 8, 16, 48, 8, 17, M_FENCE)

    // ---- upstairs: library + guest room ----
    cBox(48, 8, 8, 52, 9, 12, "bookshelf")
    cBox(49, 8, 9, 51, 9, 11, "air")
    cBox(50, 8, 12, 50, 9, 12, "air")
    cSet(50, 8, 10, "enchanting_table")
    cBox(39, 8, 8, 39, 11, 17, "bookshelf")
    cSet(56, 8, 4, "lectern")
    cSet(58, 8, 4, "cartography_table")
    cBox(54, 8, 13, 60, 8, 17, "light_blue_carpet")
    cBed(58, 8, 16)
    cBed(59, 8, 16)
    cSet(60, 8, 17, "barrel")
    cSet(60, 9, 17, "lantern")
    hPlanter(61, 7, 3, false)
    hPlanter(40, 7, 3, false)
    cSet(44, 18, 10, 'lantern ["hanging"=true]')
    cSet(52, 18, 10, 'lantern ["hanging"=true]')
}

// =====================================================================
//  GARDEN + TREES
// =====================================================================

function hGarden() {
    // planters along the terrace edge
    for (let x = -1; x < 64; x += 6) {
        if (!hInRange(x, 25, 37) && !hInRange(x, 47, 59)) hPlanter(x, 1, -5, false)
    }
    // hedge at the foot of the terrace
    for (let x = -3; x < 66; x++) {
        if (!hInRange(x, 26, 36) && cRand(0, 9) < 8) {
            if (cRand(0, 3) == 0) cSet(x, 0, -7, 'azalea_leaves_flowered ["persistent_bit"=true]')
            else cSet(x, 0, -7, 'azalea_leaves ["persistent_bit"=true]')
        }
    }
    // stepping-stone path
    for (let z = -17; z < -8; z += 2) cBox(30, -1, z, 32, -1, z, M_SMOOTH)
    // low stone border
    for (let x = -9; x < 72; x += 2) {
        if (!hInRange(x, 29, 33)) {
            if (cRand(0, 1) == 0) cSet(x, 0, -13, "mossy_cobblestone")
            else cSet(x, 0, -13, M_BRICK)
        }
    }
    // flowers
    for (let i = 0; i < 6; i++) {
        cFlowers(-9, -17, 28, -14, 14)
        cFlowers(34, -17, 71, -14, 14)
        cFlowers(-9, -12, 28, -8, 8)
        cFlowers(34, -12, 71, -8, 8)
    }
    // spruce forest around the lodge
    cTree(-7, 0, -2)
    cTree(-8, 0, 9)
    cTree(-7, 0, 21)
    cTree(69, 0, -2)
    cTree(70, 0, 9)
    cTree(69, 0, 21)
    cTree(6, 0, 29)
    cTree(18, 0, 30)
    cTree(44, 0, 30)
    cTree(57, 0, 29)
}

// the lodge on its own land, about 100 x 100
function cLodgeLand() {
    cMove(0, 0, 0, 0)
    hFenceAround(50)
    cBox(-2, -1, -52, 2, -1, -38, M_SMOOTH)
    cMove(-31, 0, -20, 0)
    hTerrace()
    hWing(0, 24, true)
    hWing(38, 62, false)
    hGreatHall()
    hChimneys()
    hHallInside()
    hLeftInside()
    hRightInside()
    hGarden()
    // back yard: pool, barn, greenhouse, vegetables
    cMove(0, 0, 0, 0)
    hPool(0, 30, 11, 6)
    cMove(-34, 0, 31, 0)
    cBarn()
    cMove(34, 0, 22, 0)
    hGreenhouse(8, 6)
    cMove(0, 0, 0, 0)
    cBox(24, -1, 34, 44, -1, 46, 'farmland ["moisturized_amount"=7]')
    cBox(24, -1, 40, 44, -1, 40, "water")
    cBox(24, 0, 34, 44, 0, 39, 'carrots ["growth"=7]')
    cBox(24, 0, 41, 44, 0, 46, 'wheat ["growth"=7]')
    for (let x = -16; x < 17; x += 8) cSmallTree(x, 0, 45, M_OAKLEAF)
    cLamp(-5, 0, -42)
    cLamp(5, 0, -42)
    cLamp(-15, 0, 22)
    cLamp(15, 0, 22)
    cFlowers(-18, 38, 18, 42, 24)
    if (cXmas) {
        cGiantTree(-20, 0, -42, 6, 20)
        cSleigh(20, 0, -40)
        cSnowman(10, 0, -44)
        cSnowman(-9, 0, -44)
        cMove(-31, 0, -20, 0)
        cWreath(31, 20, 3, 2)
        cBox(-1, 12, 0, 23, 12, 0, "glowstone")
        cBox(39, 12, 0, 63, 12, 0, "glowstone")
    }
}
function hFenceAround(r: number) {
    cBox(-r, 0, -r, r, 0, -r, M_FENCE)
    cBox(-r, 0, r, r, 0, r, M_FENCE)
    cBox(-r, 0, -r, -r, 0, r, M_FENCE)
    cBox(r, 0, -r, r, 0, r, M_FENCE)
    cBox(-2, 0, -r, 2, 0, -r, "air")
    for (let s = -3; s < 4; s += 6) {
        cBox(s, 0, -r, s, 2, -r, M_BRICK)
        cSet(s, 3, -r, "lantern")
    }
}
function hPool(x: number, z: number, a: number, b: number) {
    cBox(x - a - 3, -1, z - b - 3, x + a + 3, -1, z + b + 3, M_SMOOTH)
    cBox(x - a, -2, z - b, x + a, -2, z + b, "prismarine")
    cBox(x - a, -1, z - b, x + a, -1, z + b, M_MOAT)
    cSet(x - a + 3, -2, z, "sea_lantern")
    cSet(x + a - 3, -2, z, "sea_lantern")
    for (let k = -a + 1; k < a; k += 5) {
        cSet(x + k, 0, z + b + 2, cStair("quartz_stairs", D_SOUTH))
        cSet(x + k + 1, 0, z + b + 2, "barrel")
        cSet(x + k + 1, 1, z + b + 2, "lantern")
    }
}
function hGreenhouse(a: number, b: number) {
    cBox(-a, -1, -b, a, 5, b, "glass")
    cBox(-a + 1, 0, -b + 1, a - 1, 4, b - 1, "air")
    cBox(-a, -1, -b, a, -1, b, M_SPRUCE)
    for (let x = -a; x < a + 1; x += a) {
        cBox(x, 0, -b, x, 5, -b, M_DARK)
        cBox(x, 0, b, x, 5, b, M_DARK)
        cBox(x, 5, -b, x, 5, b, M_DARK)
    }
    cBox(-1, 0, -b, 1, 2, -b, "air")
    for (let s = -1; s < 2; s += 2) {
        cBox(s * (a - 1), 0, -b + 2, s * (a - 3), 0, b - 1, "moss_block")
        for (let z = -b + 2; z < b; z += 2) {
            cSet(s * (a - 1), 1, z, "flowering_azalea")
            cSet(s * (a - 2), 1, z, "azalea")
        }
        cHang(s * 3, 4, 0)
    }
    cBox(-1, 0, b - 2, 1, 0, b - 2, "composter")
    cSet(2, 0, b - 1, "cauldron")
}

// =====================================================================
//  THE COTTAGE  (small house, about 50 x 50)
// =====================================================================
function cCottage() {
    cMove(0, 0, 0, 0)
    hFenceAround(25)
    cBox(-1, -1, -26, 1, -1, -8, M_SMOOTH)
    // shell: two floors of 23 x 15
    cBox(-12, -1, -5, 12, 0, 11, M_COBBLE)
    cBox(-11, 1, -4, 11, 4, 10, M_WHITE)
    cBox(-11, 5, -4, 11, 5, 10, M_DARK)
    cBox(-11, 6, -4, 11, 9, 10, M_WHITE)
    cBox(-10, 0, -3, 10, 0, 9, M_SPRUCE)
    cBox(-10, 1, -3, 10, 4, 9, "air")
    cBox(-10, 5, -3, 10, 5, 9, M_SPRUCE)
    cBox(-10, 6, -3, 10, 9, 9, "air")
    for (let x = -11; x < 12; x += 11) {
        cBox(x, 1, -4, x, 9, -4, cLog("dark_oak_log", "y"))
        cBox(x, 1, 10, x, 9, 10, cLog("dark_oak_log", "y"))
    }
    cGable(-11, -4, 11, 10, 10, M_WHITE, 0)
    // rooms: living room and kitchen below, two bedrooms above
    cBox(1, 1, -3, 1, 4, 9, "oak_planks")
    cBox(1, 1, -1, 1, 3, 0, "air")
    cBox(1, 6, -3, 1, 9, 9, "oak_planks")
    cBox(1, 6, 2, 1, 8, 3, "air")
    // windows with flower boxes
    for (let x = -8; x < 9; x += 5) {
        for (let h = 2; h < 8; h += 5) {
            if (x != -3 && x != 2 || h == 7) {
                cBox(x, h, -4, x + 1, h + 1, -4, "glass")
                cBox(x, h - 1, -5, x + 1, h - 1, -5, "moss_block")
                cSet(x, h, -5, M_POPPY)
                cSet(x + 1, h, -5, M_FLOWER2)
            }
            if (x > 0 || h == 7) cBox(x, h, 10, x + 1, h + 1, 10, "glass")
        }
    }
    for (let h = 2; h < 8; h += 5) cBox(11, h, 2, 11, h + 1, 4, "glass")
    // front door with a porch
    cBox(-1, 1, -4, 0, 3, -4, "air")
    cBox(-5, 0, -8, 4, 0, -6, M_SPRUCE)
    cBox(-5, 4, -8, 4, 4, -5, M_DARK)
    cBox(-2, 0, -9, 1, 0, -9, cStair("spruce_stairs", D_SOUTH))
    cBox(-5, 1, -8, -5, 3, -8, M_FENCE)
    cBox(4, 1, -8, 4, 3, -8, M_FENCE)
    cHang(-3, 3, -7)
    cHang(2, 3, -7)
    cBox(-5, 1, -6, -4, 1, -6, cStair("spruce_stairs", D_SOUTH))
    // chimney and fireplace
    cBox(-13, 0, 1, -11, 19, 4, M_COBBLE)
    cBox(-12, 1, 2, -11, 2, 3, "air")
    cBox(-12, 1, 2, -12, 1, 3, "campfire")
    cBox(-13, 20, 2, -13, 20, 3, "campfire")
    cBox(-10, 3, 1, -10, 3, 4, cStairUp("spruce_stairs", D_WEST))
    cSet(-10, 4, 1, "lantern")
    cSet(-10, 4, 4, "lantern")
    // living room
    cBox(-9, 1, 0, -5, 1, 5, M_REDRUG)
    cBox(-5, 1, 1, -5, 1, 4, cStair("spruce_stairs", D_EAST))
    cBox(-8, 1, 0, -7, 1, 0, cStair("spruce_stairs", D_NORTH))
    cBox(-10, 1, -3, -10, 4, -2, "bookshelf")
    cBox(-8, 1, -3, -7, 1, -3, "bookshelf")
    cSet(-8, 2, -3, "flower_pot")
    cSet(-4, 1, -3, "jukebox")
    cHang(-5, 4, 2)
    // stairs up along the back wall
    for (let k = 0; k < 5; k++) {
        if (k > 0) cBox(-7 + k, 1, 8, -7 + k, k, 9, M_SPRUCE)
        cBox(-7 + k, 1 + k, 8, -7 + k, 1 + k, 9, cStair("spruce_stairs", D_EAST))
    }
    cBox(-7, 5, 8, -4, 5, 9, "air")
    cBox(-7, 6, 7, -4, 6, 7, M_FENCE)
    cBox(-10, 1, 8, -9, 2, 9, "barrel")
    // kitchen and dining
    const top = ["smoker", "crafting_table", "cauldron", "barrel", "furnace", "barrel", "barrel"]
    for (let i = 0; i < 7; i++) cSet(10, 1, 9 - i, top[i])
    cSet(10, 2, 6, "cake")
    cSet(10, 2, 3, "lantern")
    cBox(5, 1, 0, 6, 1, 3, M_FENCE)
    cBox(5, 2, 0, 6, 2, 3, M_REDRUG)
    cBox(4, 1, 0, 4, 1, 3, cStair("spruce_stairs", D_WEST))
    cBox(7, 1, 0, 7, 1, 3, cStair("spruce_stairs", D_EAST))
    cBox(2, 1, 9, 5, 1, 9, "barrel")
    cBox(2, 3, 9, 5, 3, 9, "bookshelf")
    cHang(5, 4, 1)
    cHang(7, 4, 7)
    // big bedroom
    cBed(7, 6, 8)
    cBed(8, 6, 8)
    cSet(6, 6, 9, "barrel")
    cSet(9, 6, 9, "barrel")
    cSet(6, 7, 9, "lantern")
    cSet(9, 7, 9, "lantern")
    cBox(5, 6, 3, 9, 6, 7, M_BLUERUG)
    cBox(10, 6, -3, 10, 8, -1, "bookshelf")
    cBox(3, 6, -3, 4, 6, -3, "chest")
    cSet(7, 6, -3, "cartography_table")
    cSet(7, 6, -2, cStair("spruce_stairs", D_SOUTH))
    cHang(6, 9, 1)
    // small bedroom
    cBed(-10, 6, 5)
    cSet(-9, 6, 6, "barrel")
    cSet(-9, 7, 6, "lantern")
    cBox(-8, 6, 0, -4, 6, 4, M_REDRUG)
    cBox(-10, 6, -3, -10, 8, -2, "bookshelf")
    cSet(-6, 6, -3, "loom")
    cSet(-5, 6, -3, "chest")
    cSet(0, 6, -3, "lectern")
    cHang(-5, 9, 1)
    // garden
    cWell(16, -14)
    cBox(-22, -1, -22, -12, -1, -14, 'farmland ["moisturized_amount"=7]')
    cBox(-22, -1, -18, -12, -1, -18, "water")
    cBox(-22, 0, -22, -12, 0, -19, 'carrots ["growth"=7]')
    cBox(-22, 0, -17, -12, 0, -14, 'wheat ["growth"=7]')
    cDisc(16, 18, 5, -2, -1, "sand")
    cDisc(16, 18, 4, -2, -1, M_MOAT)
    cBench(12, 12)
    cSmallTree(-19, 0, -6, M_OAKLEAF)
    cSmallTree(19, 0, 2, M_OAKLEAF)
    cSmallTree(21, 0, -21, M_OAKLEAF)
    cTree(-20, 0, 8)
    cTree(2, 0, 20)
    // tool shed
    cBox(-21, -1, 16, -13, 3, 23, M_SPRUCE)
    cBox(-20, 0, 17, -14, 3, 22, "air")
    cGable(-21, 16, -13, 23, 4, M_SPRUCE, 0)
    cBox(-13, 0, 19, -13, 2, 20, "air")
    cNook(-20, 0, 22, -1, 1, 2)
    cNook(-20, 0, 17, -1, -1, 4)
    cHang(-17, 3, 20)
    cLamp(-3, 0, -14)
    cLamp(3, 0, -14)
    cFlowers(4, -12, 12, -9, 12)
    cFlowers(-11, -12, -4, -9, 12)
    cFlowers(5, -23, 13, -17, 12)
    if (cXmas) {
        cGiantTree(9, 0, -17, 4, 14)
        cWreath(0, 7, -5, 2)
        cSnowman(-6, 0, -18)
        cNook(-1, 1, -3, 1, -1, 9)
    }
}

// =====================================================================
//  THE MANSION  (big house, about 250 x 250)
// =====================================================================
// something special for the middle of a big room
function hCenter(x: number, y: number, z: number, kind: number) {
    const k = kind % 10
    if (k == 0) {               // long dinner table
        cBox(x - 4, y, z, x + 4, y, z, M_FENCE)
        cBox(x - 4, y + 1, z, x + 4, y + 1, z, M_REDRUG)
        cBox(x - 4, y, z - 1, x + 4, y, z - 1, cStair("spruce_stairs", D_NORTH))
        cBox(x - 4, y, z + 1, x + 4, y, z + 1, cStair("spruce_stairs", D_SOUTH))
        cSet(x, y + 1, z, "cake")
        cSet(x - 3, y + 1, z, "lantern")
        cSet(x + 3, y + 1, z, "lantern")
    } else if (k == 1) {        // four-poster bed
        cBox(x - 3, y, z - 3, x + 3, y, z + 2, M_REDRUG)
        cBed(x, y, z)
        cBed(x + 1, y, z)
        cBox(x - 1, y, z + 2, x + 2, y + 2, z + 2, M_DARK)
        cBox(x - 1, y, z - 1, x - 1, y + 2, z - 1, M_FENCE)
        cBox(x + 2, y, z - 1, x + 2, y + 2, z - 1, M_FENCE)
        cBox(x - 1, y + 3, z - 1, x + 2, y + 3, z + 2, M_REDWOOL)
    } else if (k == 2) {        // grand piano
        cBox(x - 4, y, z - 3, x + 3, y, z + 3, M_BLUERUG)
        cBox(x - 2, y, z - 1, x + 1, y, z + 2, M_DARK)
        cBox(x - 2, y, z - 2, x + 1, y, z - 2, "quartz_block")
        cBox(x - 2, y + 1, z + 2, x + 1, y + 2, z + 2, M_DARK)
        cSet(x, y, z - 4, cStair("spruce_stairs", D_NORTH))
        cSet(x + 3, y, z, "noteblock")
        cSet(x + 3, y, z + 1, "jukebox")
    } else if (k == 3) {        // marble bath
        cBox(x - 3, y, z - 2, x + 3, y, z + 2, "quartz_block")
        cBox(x - 2, y, z - 1, x + 2, y, z + 1, "water")
        cBox(x - 3, y + 1, z - 2, x - 3, y + 1, z + 2, "flowering_azalea")
        cSet(x + 3, y + 1, z - 2, "lantern")
        cSet(x + 3, y + 1, z + 2, "lantern")
    } else if (k == 4) {        // billiard table
        cBox(x - 2, y, z - 1, x + 2, y, z + 1, M_DARK)
        cBox(x - 2, y + 1, z - 1, x + 2, y + 1, z + 1, "green_carpet")
        cBox(x - 4, y, z + 3, x + 4, y, z + 3, cStair("spruce_stairs", D_SOUTH))
    } else if (k == 5) {        // library island
        cBox(x - 3, y, z - 2, x + 3, y + 1, z - 2, "bookshelf")
        cBox(x - 3, y, z + 2, x + 3, y + 1, z + 2, "bookshelf")
        cSet(x, y, z, "enchanting_table")
        cSet(x - 2, y, z, "lectern")
        cSet(x + 2, y, z, "lectern")
    } else if (k == 6) {        // kitchen island
        const tops = ["barrel", "crafting_table", "smoker", "cauldron", "furnace", "barrel"]
        for (let i = 0; i < 6; i++) cSet(x - 3 + i, y, z, tops[i])
        cSet(x - 3, y + 1, z, "cake")
        cSet(x + 2, y + 1, z, "flower_pot")
        cBox(x - 3, y, z - 2, x + 2, y, z - 2, cStair("spruce_stairs", D_NORTH))
    } else if (k == 7) {        // office
        cBox(x - 3, y, z - 2, x + 3, y, z + 3, M_BLUERUG)
        cBox(x - 2, y, z, x + 2, y, z, M_DARK)
        cSet(x - 2, y + 1, z, "lantern")
        cSet(x + 2, y, z + 1, "cartography_table")
        cSet(x, y, z + 1, cStair("spruce_stairs", D_SOUTH))
    } else if (k == 8) {        // indoor garden
        cBox(x - 3, y, z - 3, x + 3, y, z + 3, "moss_block")
        cBox(x - 1, y, z - 1, x + 1, y, z + 1, "water")
        for (let s = -3; s < 4; s += 3) {
            cSet(x + s, y + 1, z - 3, "flowering_azalea")
            cSet(x + s, y + 1, z + 3, "azalea")
        }
    } else {                    // treasure gallery
        const gems = ["gold_block", "diamond_block", "emerald_block", "amethyst_block"]
        for (let i = 0; i < 4; i++) {
            const gx = x - 3 + (i % 2) * 6
            const gz = z - 2 + Math.floor(i / 2) * 4
            cSet(gx, y, gz, "quartz_block")
            cSet(gx, y + 1, gz, gems[i])
            cSet(gx, y + 2, gz, "lantern")
        }
        cBox(x - 1, y, z - 3, x + 1, y, z + 3, M_REDRUG)
    }
}
// one long block of the mansion: 3 floors, a hallway and rooms on both sides.
// n = rooms on each side of the middle, hall = leave the middle free
function hBlock(n: number, hall: boolean, st: number, seed: number) {
    const L = n * 14
    cBox(-L - 1, -1, -19, L + 1, 0, 19, M_BRICK)
    cBox(-L, 1, -18, L, 24, 18, "quartz_block")
    cBox(-L - 1, 24, -19, L + 1, 24, 19, M_SMOOTH)
    for (let f = 0; f < 3; f++) {
        const y = f * 8
        if (f > 0) cBox(-L - 1, y, -19, L + 1, y, 19, M_SMOOTH)
        cBox(-L + 1, y, -17, L - 1, y, 17, M_SPRUCE)
        cBox(-L + 1, y + 1, -2, L - 1, y + 7, 2, "air")
        cBox(-L + 1, y + 1, -1, L - 1, y + 1, 0, M_REDRUG)
        for (let i = 0; i < n * 2; i++) {
            if (hall && (i == n || i == n - 1)) continue
            const x = -L + 7 + 14 * i
            for (let s = -1; s < 2; s += 2) {
                const z = s * 10
                cBox(x - 6, y + 1, s * 4, x + 6, y + 7, s * 17, "air")
                cBox(x - 1, y + 1, s * 3, x + 1, y + 3, s * 3, "air")
                // windows with sills
                for (let w = -4; w < 4; w += 5) {
                    cBox(x + w, y + 3, s * 18, x + w + 2, y + 6, s * 18, "glass")
                    cBox(x + w, y + 2, s * 19, x + w + 2, y + 2, s * 19, M_SMOOTH)
                    if (cXmas) cBox(x + w, y + 7, s * 19, x + w + 2, y + 7, s * 19, "glowstone")
                }
                const kind = seed + f * 7 + i * 3 + s + 1
                hCenter(x, y + 1, z, kind)
                cRoomBig(x, y + 1, z, 5, 6, kind)
                if (i == 0 || i == n * 2 - 1) {
                    // end walls get windows too
                    let e = -L
                    if (i > 0) e = L
                    cBox(e, y + 3, s * 6, e, y + 6, s * 7, "glass")
                    cBox(e, y + 3, s * 13, e, y + 6, s * 14, "glass")
                }
                cHang(x - 3, y + 7, z)
                cHang(x + 3, y + 7, z)
                // fireplace or picture on the wall
                if (i % 2 == 0 && i > 0) {
                    cBox(x - 6, y + 1, z - 1, x - 6, y + 4, z + 1, "brick_block")
                    cSet(x - 6, y + 1, z, "campfire")
                    cBox(x - 6, y + 2, z, x - 6, y + 3, z, "air")
                } else {
                    cBox(x + 6, y + 3, z - 1, x + 6, y + 4, z + 1, M_BLUEWOOL)
                    cSet(x + 6, y + 4, z, "gold_block")
                }
            }
            cHang(x, y + 7, 0)
        }
        // windows at the ends of the hallway
        cBox(-L, y + 3, -1, -L, y + 6, 1, "glass")
        cBox(L, y + 3, -1, L, y + 6, 1, "glass")
    }
    // staircases between the floors
    for (let f = 0; f < 2; f++) {
        const y = f * 8
        cBox(st + 2, y + 8, 1, st + 6, y + 8, 2, "air")
        for (let k = 0; k < 8; k++) cBox(st + k, y + 1 + k, 1, st + k, y + 1 + k, 2, cStair("spruce_stairs", D_EAST))
        cBox(st + 2, y + 9, 0, st + 6, y + 9, 0, M_FENCE)
    }
    // corner columns and roof
    for (let x = -L - 1; x < L + 2; x += 14) {
        cBox(x, 1, -19, x, 23, -19, M_SMOOTH)
        cBox(x, 1, 19, x, 23, 19, M_SMOOTH)
    }
    cGable(-L, -18, L, 18, 25, "quartz_block", 14)
    for (let x = -L + 7; x < L; x += 14) cSet(x, 25, 0, "lantern")
    for (let e = -L; e < L + 1; e += L * 2) {
        cBox(e, 29, -2, e, 33, 2, "glass")
        cBox(e, 28, -1, e, 34, 1, "glass")
    }
}
function cMansion() {
    // land
    cMove(0, 0, 0, 0)
    for (let q = 0; q < 4; q++) {
        sQ = q
        cBox(-124, 0, -124, 124, 1, -124, M_BRICK)
        cBox(-124, 2, -124, 124, 3, -124, "iron_bars")
        for (let x = -124; x < 124; x += 31) {
            cBox(x - 1, 0, -125, x + 1, 4, -123, M_SMOOTH)
            cSet(x, 5, -124, "lantern")
        }
    }
    sQ = 0
    cBox(-4, 0, -124, 4, 3, -124, "air")
    for (let s = -6; s < 7; s += 12) {
        cBox(s - 1, 0, -125, s + 1, 7, -123, M_BRICK)
        cSet(s, 8, -124, "campfire")
    }
    cBox(-4, -1, -128, 4, -1, -26, M_SAND)
    cDisc(0, -72, 17, -1, -1, M_SAND)
    cFountain(0, -72)
    for (let z = -118; z < -92; z += 8) {
        for (let s = -12; s < 13; s += 24) cSmallTree(s, 0, z, M_OAKLEAF)
        cLamp(-6, 0, z + 4)
        cLamp(6, 0, z + 4)
    }
    // flower gardens with hedges on both sides of the drive
    for (let s = -60; s < 61; s += 120) {
        for (let k = 0; k < 4; k++) {
            const gx = s - 13 + (k % 2) * 26
            const gz = -94 + Math.floor(k / 2) * 26
            cBox(gx - 10, 0, gz - 10, gx + 10, 0, gz + 10, M_OAKLEAF)
            cBox(gx - 9, 0, gz - 9, gx + 9, 0, gz + 9, "air")
            cBox(gx - 1, 0, gz - 10, gx + 1, 0, gz + 10, "air")
            cBox(gx - 10, 0, gz - 1, gx + 10, 0, gz + 1, "air")
            cBox(gx - 1, -1, gz - 10, gx + 1, -1, gz + 10, M_SAND)
            cBox(gx - 10, -1, gz - 1, gx + 10, -1, gz + 1, M_SAND)
            cFlowers(gx - 8, gz - 8, gx - 2, gz - 2, 14)
            cFlowers(gx + 2, gz - 8, gx + 8, gz - 2, 14)
            cFlowers(gx - 8, gz + 2, gx - 2, gz + 8, 14)
            cFlowers(gx + 2, gz + 2, gx + 8, gz + 8, 14)
            cSmallTree(gx - 5, 0, gz + 5, M_OAKLEAF)
            cSmallTree(gx + 5, 0, gz - 5, M_OAKLEAF)
        }
        cLamp(s, 0, -81)
    }
    // main house and two wings
    cMove(0, 0, 0, 0)
    if (cSeen(-45, -22, 45, 22)) hBlock(3, true, 23, 0)
    cMove(-61, 0, -7, 1)
    if (cSeen(-32, -22, 32, 22)) hBlock(2, false, -4, 3)
    cMove(61, 0, -7, 1)
    if (cSeen(-32, -22, 32, 22)) hBlock(2, false, -4, 6)
    cMove(0, 0, 0, 0)
    for (let f = 0; f < 3; f++) {
        for (let s = -1; s < 2; s += 2) cBox(s * 42, f * 8 + 1, -1, s * 43, f * 8 + 4, 1, "air")
    }
    if (cSeen(-16, -30, 16, 22)) hGrandHall()
    // terrace, pool, greenhouse behind the house
    cBox(-40, -1, 20, 40, 0, 34, M_SMOOTH)
    cBox(-2, 1, 18, 2, 4, 18, "air")
    cBox(-8, 0, 35, 8, 0, 35, cStair("stone_brick_stairs", D_NORTH))
    for (let x = -36; x < 37; x += 12) {
        if (x != 0) {
            cLamp(x, 1, 33)
            cBox(x - 2, 1, 26, x - 2, 1, 27, M_FENCE)
            cBox(x - 2, 2, 26, x - 2, 2, 27, M_REDRUG)
            cBox(x - 3, 1, 26, x - 3, 1, 27, cStair("spruce_stairs", D_WEST))
            cBox(x - 1, 1, 26, x - 1, 1, 27, cStair("spruce_stairs", D_EAST))
        }
    }
    hPool(0, 50, 20, 8)
    cMove(0, 0, 100, 0)
    hGreenhouse(16, 10)
    cMove(-80, 0, 80, 0)
    if (cSeen(-31, -31, 31, 31)) cMaze()
    cMove(80, 0, 80, 0)
    if (cSeen(-31, -31, 31, 31)) cPark()
    // stables and guest house
    cMove(104, 0, -5, 0)
    if (cSeen(-13, -17, 13, 17)) cBarn()
    cMove(-104, -6, 0, 0)
    if (cSeen(-9, -9, 9, 9)) cHouse(-6, -6, 6, 6, 1, 5)
    cMove(0, 0, 0, 0)
    for (let z = -40; z < 45; z += 14) {
        if (z < -22 || z > 18) {
            cSmallTree(-104, 0, z, M_OAKLEAF)
            cSmallTree(104, 0, z, M_OAKLEAF)
        }
    }
    cFlowers(-40, 66, 40, 84, 50)
    for (let x = -36; x < 37; x += 12) cTree(x, 0, 118)
    if (cXmas) {
        cSleigh(-24, 0, -50)
        cSnowman(24, 0, -56)
        cSnowman(-34, 0, -60)
        cGiantTree(34, 0, -50, 8, 26)
    }
}
// entrance hall two floors high, with a ballroom on top
function hGrandHall() {
    cBox(-13, 1, -17, 13, 15, 17, "air")
    cBox(-13, 0, -17, 13, 0, 17, M_SMOOTH)
    for (let x = -12; x < 13; x += 4) cBox(x, 0, -17, x + 1, 0, 17, "quartz_block")
    cBox(-2, 0, -17, 2, 0, 1, M_REDWOOL)
    // gallery
    cBox(-13, 8, -17, -10, 8, 17, M_SPRUCE)
    cBox(10, 8, -17, 13, 8, 17, M_SPRUCE)
    cBox(-9, 8, 10, 9, 8, 17, M_SPRUCE)
    cBox(-10, 9, -17, -10, 9, 10, M_FENCE)
    cBox(10, 9, -17, 10, 9, 10, M_FENCE)
    cBox(-9, 9, 10, 9, 9, 10, M_FENCE)
    cBox(-2, 9, 10, 2, 9, 10, "air")
    // grand staircase
    for (let k = 0; k < 8; k++) {
        cBox(-3, 1, 2 + k, 3, 1 + k, 2 + k, M_SMOOTH)
        cBox(-2, 1 + k, 2 + k, 2, 1 + k, 2 + k, cStair("quartz_stairs", D_SOUTH))
        cSet(-3, 2 + k, 2 + k, M_FENCE)
        cSet(3, 2 + k, 2 + k, M_FENCE)
    }
    // columns, chandelier, seats, plants
    for (let s = -9; s < 10; s += 18) {
        for (let z = -14; z < 9; z += 11) {
            cBox(s, 1, z, s, 15, z, "quartz_block")
            cSet(s, 1, z, M_CHISEL)
            cSet(s, 5, z, "glowstone")
            cSet(s, 12, z, "glowstone")
        }
        cBox(s + 3 * Math.sign(s), 1, -12, s + 3 * Math.sign(s), 1, -7, cStair("spruce_stairs", s > 0 ? D_EAST : D_WEST))
        cNook(s + 4 * Math.sign(s), 1, -17, Math.sign(s), -1, 9)
        cNook(s + 4 * Math.sign(s), 1, 17, Math.sign(s), 1, 3)
        cNook(s + 4 * Math.sign(s), 9, 17, Math.sign(s), 1, 7)
    }
    cBox(0, 12, -7, 0, 15, -7, M_FENCE)
    cDisc(0, -7, 3, 11, 11, M_DARK)
    cDisc(0, -7, 2, 10, 10, "glowstone")
    for (let i = 0; i < 8; i++) {
        const t = i * 0.785
        cHang(Math.round(3 * Math.cos(t)), 10, -7 + Math.round(3 * Math.sin(t)))
    }
    for (let z = -14; z < 16; z += 7) {
        cHang(-12, 7, z)
        cHang(12, 7, z)
        cHang(-12, 15, z)
        cHang(12, 15, z)
    }
    // ballroom
    cBox(-13, 16, -17, 13, 16, 17, M_SPRUCE)
    cBox(-9, 16, -13, 9, 16, 9, "quartz_block")
    cBox(-13, 17, -17, 13, 23, 17, "air")
    cBox(-8, 17, 13, 8, 17, 17, M_DARK)
    cSet(-4, 18, 15, "jukebox")
    cBox(-1, 18, 15, 3, 18, 16, M_DARK)
    cBox(-1, 18, 14, 3, 18, 14, "quartz_block")
    cBox(5, 18, 15, 7, 18, 15, "noteblock")
    for (let x = -10; x < 11; x += 10) {
        for (let z = -10; z < 9; z += 9) {
            cHang(x, 23, z)
            cHang(x + 1, 23, z)
        }
    }
    for (let z = -15; z < 8; z += 4) {
        cSet(-13, 17, z, cStair("quartz_stairs", D_WEST))
        cSet(13, 17, z, cStair("quartz_stairs", D_EAST))
    }
    cBox(-13, 17, -2, -13, 17, 2, "air")
    cBox(13, 17, -2, 13, 17, 2, "air")
    // tall front windows and the door
    for (let s = -8; s < 9; s += 12) {
        cBox(s, 3, -18, s + 4, 14, -18, "glass")
        cBox(s, 18, -18, s + 4, 22, -18, "glass")
        cBox(s, 18, 18, s + 4, 22, 18, "glass")
        cBox(s, 10, 18, s + 4, 14, 18, "glass")
    }
    cBox(-2, 1, -18, 2, 6, -18, M_DARK)
    cBox(-1, 1, -19, 1, 4, -18, "air")
    // porch with white columns
    cBox(-13, -1, -27, 13, 0, -20, M_SMOOTH)
    cBox(-5, 0, -28, 5, 0, -28, cStair("stone_brick_stairs", D_SOUTH))
    for (let x = -12; x < 13; x += 6) {
        if (x == 0) continue
        cBox(x, 1, -26, x, 15, -26, "quartz_block")
        cSet(x, 1, -26, M_CHISEL)
        cSet(x, 15, -26, M_CHISEL)
    }
    cBox(-13, 16, -27, 13, 16, -20, M_SMOOTH)
    for (let x = -9; x < 10; x += 9) cHang(x, 15, -23)
    cFlip = true
    cGable(-27, -13, -20, 13, 17, "quartz_block", 0)
    cFlip = false
    if (cXmas) {
        cWreath(0, 21, -28, 3)
        cGiantTree(-5, 1, -10, 3, 12)
        cBox(-13, 16, -28, 13, 16, -28, "glowstone")
    }
}

// =====================================================================
//  ONE COMMAND DOES IT ALL
// =====================================================================
// size of each build: middle to edge, section size, sections in a row
const C_HALVES = [0, 552, 258, 140, 128, 52, 27]
const C_TILES = [0, 138, 129, 140, 128, 104, 54]
const C_GRIDS = [0, 8, 4, 2, 2, 1, 1]
// commands each build needs (for the time estimates)
const C_COUNTS = [0, 90666, 35937, 11812, 6695, 1602, 397]
const C_NAMES = ["", "bigcastle", "midcastle", "smallcastle", "bighouse", "midhouse", "smallhouse"]

// builds everything that is inside the current section
function cSection() {
    sQ = 0
    cMove(0, 0, 0, 0)
    let high = 80
    if (cKind < 4 && tX1 < 125 && tX2 > -125 && tZ1 < 125 && tZ2 > -140) high = 110
    if (cKind > 3) high = 50
    cBox(tX1, 0, tZ1, tX2, high, tZ2, "air")
    cBox(tX1, -1, tZ1, tX2, -1, tZ2, M_GRASS)
    if (cKind == 1) {
        for (let q = 0; q < 4; q++) cOuterMoat(q)
        for (let q = 0; q < 4; q++) cCitySide(q)
        cRing(290, 145, 145, 14, 4)
        cRing(505, 170, 338, 17, 5)
        cCitadel()
        if (cXmas) {
            cMove(0, 0, 0, 0)
            cSleigh(16, 0, -300)
            cSnowman(-14, 0, -488)
            cSnowman(14, 0, -488)
        }
    } else if (cKind == 2) {
        for (let q = 0; q < 4; q++) cMidSide(q)
        cRing(238, 120, 120, 14, 4)
        cCitadel()
        if (cXmas) {
            cMove(0, 0, 0, 0)
            cSleigh(-130, 0, -125)
        }
    } else if (cKind == 3) {
        cCitadel()
        if (cXmas) {
            cMove(0, 0, 0, 0)
            cSleigh(34, 0, -126)
            cSnowman(-12, 0, -137)
            cSnowman(12, 0, -137)
        }
    } else if (cKind == 4) cMansion()
    else if (cKind == 5) cLodgeLand()
    else cCottage()
}
function cOrigin() {
    const here = player.position()
    cOX = here.getValue(Axis.X)
    cOY = here.getValue(Axis.Y)
    cOZ = here.getValue(Axis.Z) + cHalf + 8
}
function cPlan(kind: number) {
    cKind = kind
    cHalf = C_HALVES[kind]
    cTile = C_TILES[kind]
    cGrid = C_GRIDS[kind]
}
function cHome() {
    player.execute("tp @s " + cAt(0, 0, -cHalf - 8))
}
function cCheats(): boolean {
    const spot = "setblock " + cAt(0, 6, -cHalf - 8) + " "
    player.execute(spot + "air")
    if (player.execute(spot + "stone")) {
        player.execute(spot + "air")
        return true
    }
    player.say("Commands are not working here. Turn on cheats in the world settings and try again.")
    return false
}
// Compares normal and fast mode in the sky. Returns game ticks for 60 commands.
function cSpeed(x: number, y: number, z: number): number {
    const spots: string[] = []
    for (let i = 0; i < 60; i++) spots.push(cAt(x + (i % 10) * 2, y, z + Math.floor(i / 10) * 2))
    const area = "fill " + cAt(x, y, z) + " " + cAt(x + 18, y, z + 10) + " "
    cFast = false
    player.execute(area + "air")
    const t0 = gameplay.timeQuery(GAME_TIME)
    for (let i = 0; i < 60; i++) player.execute("setblock " + spots[i] + " stone")
    const slow = Math.max(1, gameplay.timeQuery(GAME_TIME) - t0)
    player.execute(area + "air")
    cFast = true
    const t1 = gameplay.timeQuery(GAME_TIME)
    for (let i = 0; i < 60; i++) {
        const bx = x + (i % 10) * 2
        const bz = z + Math.floor(i / 10) * 2
        cSend(bx, y, bz, bx, y, bz, "stone", "setblock " + spots[i] + " stone")
    }
    cWait()
    const quick = Math.max(1, gameplay.timeQuery(GAME_TIME) - t1)
    // every single block must really be there, or fast mode stays off
    let there = 0
    for (let i = 0; i < 60; i++) {
        if (player.execute("testforblock " + spots[i] + " stone")) there += 1
    }
    player.execute(area + "air")
    cFast = there == 60 && quick < slow * 0.7
    if (cFast) return quick
    return slow
}
// flies you above the next section and waits until Minecraft has loaded it
function cTravel(n: number): boolean {
    const row = Math.floor((n - 1) / cGrid)
    let col = (n - 1) % cGrid
    if (row % 2 == 1) col = cGrid - 1 - col
    tX1 = -cHalf + col * cTile
    tZ1 = -cHalf + row * cTile
    tX2 = tX1 + cTile - 1
    tZ2 = tZ1 + cTile - 1
    const cx = tX1 + Math.floor(cTile / 2)
    const cz = tZ1 + Math.floor(cTile / 2)
    player.execute("tickingarea remove stormwatch")
    player.execute("tickingarea add " + cAt(tX1, 0, tZ1) + " " + cAt(tX2, 0, tZ2) + " stormwatch true")
    player.execute("effect @s slow_falling 600 0 true")
    player.execute("tp @s " + cAt(cx, 116, cz))
    const px = [tX1, tX2, tX1, tX2, cx]
    const pz = [tZ1, tZ1, tZ2, tZ2, cz]
    for (let attempt = 0; attempt < 120; attempt++) {
        let ready = 0
        for (let i = 0; i < 5; i++) {
            const spot = "setblock " + cAt(px[i], 111, pz[i]) + " "
            if (player.execute(spot + "stone")) {
                ready += 1
                player.execute(spot + "air")
            }
        }
        if (ready == 5) {
            // a glass platform to watch from
            player.execute("fill " + cAt(cx - 3, 113, cz - 3) + " " + cAt(cx + 3, 113, cz + 3) + " glass")
            player.execute("tp @s " + cAt(cx, 114, cz))
            cTestSpot(cOX + cx, cOY + 120, cOZ + cz + 6)
            return true
        }
        loops.pause(1000)
    }
    return false
}
function cLeave() {
    const cx = tX1 + Math.floor(cTile / 2)
    const cz = tZ1 + Math.floor(cTile / 2)
    player.execute("fill " + cAt(cx - 3, 113, cz - 3) + " " + cAt(cx + 3, 113, cz + 3) + " air")
    player.execute("setblock " + cAt(cx, 119, cz + 6) + " air")
    player.execute("setblock " + cAt(cx, 120, cz + 6) + " air")
}
function cBuild(kind: number, xmas: boolean, from: number) {
    if (cBusy) {
        player.say("Still building. Please wait.")
        return
    }
    let first = 1
    if (from > 1) first = from
    const sections = C_GRIDS[kind] * C_GRIDS[kind]
    if (first > sections) {
        player.say("This one only has " + sections + " sections.")
        return
    }
    cBusy = true
    // continuing the same build in the same place? then keep the old spot
    const again = first > 1 && cKind == kind && cSent > 0
    cPlan(kind)
    cTheme(xmas)
    if (!again) cOrigin()
    if (cCheats()) {
        cSent = 0
        cMissed = 0
        cFirstMiss = ""
        cNoTurn = 0
        // gold start block, so you can find this spot again
        player.execute("setblock " + cAt(0, -1, -cHalf - 8) + " gold_block")
        const started = gameplay.timeQuery(GAME_TIME)
        let stopped = 0
        for (let n = first; n < sections + 1; n++) {
            player.say("Section " + n + " of " + sections)
            if (!cTravel(n)) {
                stopped = n
                break
            }
            if (n == first) {
                cSpeed(tX1 + 4, 112, tZ1 + 4)
                if (cFast) player.say("Fast mode works here.")
            }
            cSection()
            cWait()
            cLeave()
            const minutes = (gameplay.timeQuery(GAME_TIME) - started) / 1200
            const left = Math.ceil(minutes / (n - first + 1) * (sections - n))
            if (n < sections && (n % 4 == 0 || sections < 17)) player.say("About " + left + " minutes left")
        }
        player.execute("tickingarea remove stormwatch")
        cHome()
        agent.teleportToPlayer()
        if (stopped > 0) {
            player.say("Section " + stopped + " did not load. Type the same command with " + stopped + " after it.")
        } else {
            player.say("Finished! Walk south. " + cSent + " commands sent, " + cMissed + " made no change.")
            if (cMissed > 0) player.say("First one: " + cFirstMiss)
            if (cNoTurn > 0) player.say(cNoTurn + " kinds of blocks could not be turned in this version.")
        }
    }
    cBusy = false
}
function cCommand(kind: number) {
    player.onChat(C_NAMES[kind], function (section: number) {
        cBuild(kind, false, section)
    })
    player.onChat("xmas" + C_NAMES[kind], function (section: number) {
        cBuild(kind, true, section)
    })
}
for (let i = 1; i < 7; i++) cCommand(i)

player.onChat("come", function () {
    agent.teleportToPlayer()
})
// checks this Minecraft version and says how long everything takes
player.onChat("buildtest", function () {
    if (cBusy) {
        player.say("Still building. Please wait.")
        return
    }
    cBusy = true
    const old = cKind
    if (cKind == 0) cPlan(6)
    cOrigin()
    if (cCheats()) {
        const z = -cHalf - 8
        cTestSpot(cOX, cOY + 12, cOZ + z)
        // four stairs in front of you: each tall back points at the gold block
        cNoTurn = 0
        sQ = 0
        player.execute("setblock " + cAt(0, 0, z + 4) + " gold_block")
        const dx = [-1, 1, 0, 0]
        const dz = [0, 0, -1, 1]
        for (let d = 0; d < 4; d++) {
            mQ = 0
            player.execute("setblock " + cAt(dx[d], 0, z + 4 + dz[d]) + " " + cResolve(cStair("stone_brick_stairs", d)))
        }
        if (cJudge == 3) player.say("I can't tell which blocks work here.")
        else if (cNoTurn > 0) player.say("Stairs can't be turned in this version. Tell me your Minecraft version.")
        else player.say("Stairs work. Written as: " + cResolve(cStair("stone_brick_stairs", D_SOUTH)))
        const ticks = cSpeed(-9, 8, z)
        if (cFast) player.say("Fast mode works here.")
        for (let i = 1; i < 7; i++) {
            player.say(C_NAMES[i] + ": about " + Math.ceil(ticks * C_COUNTS[i] / 72000) + " min")
        }
        player.execute("setblock " + cAt(0, 11, z) + " air")
        player.execute("setblock " + cAt(0, 12, z) + " air")
    }
    cKind = old
    cBusy = false
})
