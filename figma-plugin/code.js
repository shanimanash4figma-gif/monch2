// Monch – S1 Handoff Generator (conservative ES5-compatible build)
// No spread, no optional catch, no destructuring params, no combineAsVariants

// ── Token colors ──────────────────────────────────────────────────────────────
var C = {
  bg:            { r: 0.945, g: 0.961, b: 0.984 },
  white:         { r: 1,     g: 1,     b: 1     },
  navy:          { r: 0.047, g: 0.188, b: 0.345 },
  midBlue:       { r: 0.290, g: 0.369, b: 0.471 },
  mutedBlue:     { r: 0.478, g: 0.576, b: 0.722 },
  brand:         { r: 0.000, g: 0.408, b: 0.961 },
  brandHover:    { r: 0.000, g: 0.341, b: 0.800 },
  brandActive:   { r: 0.000, g: 0.271, b: 0.639 },
  brandDisabled: { r: 0.941, g: 0.953, b: 0.965 },
  inputBg:       { r: 0.976, g: 0.980, b: 0.984 },
  inputBorder:   { r: 0.522, g: 0.588, b: 0.686 },
  cardBorder:    { r: 0.875, g: 0.875, b: 0.875 },
  divider:       { r: 0.910, g: 0.918, b: 0.929 },
  charCount:     { r: 0.604, g: 0.678, b: 0.800 },
  placeholder:   { r: 0.627, g: 0.682, b: 0.753 },
  topicBorder:   { r: 0.867, g: 0.894, b: 0.937 },
  linkBorder:    { r: 0.765, g: 0.812, b: 0.906 },  // #C3CFE7 – info link button border
  hdrStart:      { r: 0.008, g: 0.373, b: 0.859 },
  hdrEnd:        { r: 0.043, g: 0.212, b: 0.408 },
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function solid(c, a) {
  if (a === undefined) a = 1
  return [{ type: 'SOLID', color: c, opacity: a }]
}

function shadow(node, y, blur, opacity, cr, cg, cb) {
  if (y === undefined) y = 4
  if (blur === undefined) blur = 16
  if (opacity === undefined) opacity = 0.13
  if (cr === undefined) cr = 0.024
  if (cg === undefined) cg = 0.302
  if (cb === undefined) cb = 0.678
  node.effects = [{
    type: 'DROP_SHADOW',
    color: { r: cr, g: cg, b: cb, a: opacity },
    offset: { x: 0, y: y },
    radius: blur,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL',
  }]
}

function autoFrame(name, w, h) {
  var f = figma.createFrame()
  f.name = name
  f.resize(w, h)
  f.fills = []
  f.layoutMode = 'VERTICAL'
  f.primaryAxisSizingMode = 'AUTO'
  f.counterAxisSizingMode = 'AUTO'
  f.itemSpacing = 0
  return f
}

var RUBIK_LOADED = false
var INTER_LOADED = false

function setFont(node, style) {
  if (RUBIK_LOADED) {
    node.fontName = { family: 'Rubik', style: style }
  } else if (INTER_LOADED) {
    node.fontName = { family: 'Inter', style: style }
  }
}

function makeText(chars, size, style, color) {
  var t = figma.createText()
  setFont(t, style)
  t.fontSize = size
  t.characters = chars
  t.fills = solid(color)
  return t
}

// ── Font loading ───────────────────────────────────────────────────────────────
async function loadFonts() {
  try {
    await figma.loadFontAsync({ family: 'Rubik', style: 'Regular' })
    await figma.loadFontAsync({ family: 'Rubik', style: 'Medium' })
    await figma.loadFontAsync({ family: 'Rubik', style: 'Bold' })
    RUBIK_LOADED = true
  } catch(e) {
    try {
      await figma.loadFontAsync({ family: 'Inter', style: 'Regular' })
      await figma.loadFontAsync({ family: 'Inter', style: 'Medium' })
      await figma.loadFontAsync({ family: 'Inter', style: 'Bold' })
      INTER_LOADED = true
    } catch(e2) {
      figma.notify('Warning: could not load fonts', { error: true })
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GOV HEADER  (65px blue gradient bar)
// ─────────────────────────────────────────────────────────────────────────────
function buildHeader(screenW) {
  var hdr = figma.createFrame()
  hdr.name = 'GovHeader'
  hdr.resize(screenW, 65)
  hdr.layoutMode = 'HORIZONTAL'
  hdr.primaryAxisAlignItems = 'SPACE_BETWEEN'
  hdr.counterAxisAlignItems = 'CENTER'
  hdr.paddingLeft = 32
  hdr.paddingRight = 32
  hdr.primaryAxisSizingMode = 'FIXED'
  hdr.counterAxisSizingMode = 'FIXED'
  hdr.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [
      { position: 0, color: { r: 0.008, g: 0.373, b: 0.859, a: 1 } },
      { position: 1, color: { r: 0.043, g: 0.212, b: 0.408, a: 1 } },
    ],
  }]

  // Logo placeholder
  var logo = figma.createFrame()
  logo.name = 'Logo'
  logo.resize(117, 52)
  logo.cornerRadius = 4
  logo.fills = solid(C.white, 0.15)
  logo.layoutMode = 'HORIZONTAL'
  logo.primaryAxisAlignItems = 'CENTER'
  logo.counterAxisAlignItems = 'CENTER'
  logo.primaryAxisSizingMode = 'FIXED'
  logo.counterAxisSizingMode = 'FIXED'
  var logoTxt = makeText('gov.il', 12, 'Bold', C.white)
  logo.appendChild(logoTxt)

  // Nav row
  var nav = figma.createFrame()
  nav.name = 'NavButtons'
  nav.layoutMode = 'HORIZONTAL'
  nav.itemSpacing = 24
  nav.fills = []
  nav.primaryAxisSizingMode = 'AUTO'
  nav.counterAxisSizingMode = 'AUTO'
  nav.primaryAxisAlignItems = 'CENTER'
  nav.counterAxisAlignItems = 'CENTER'
  var navLabels = ['לאזור האישי', 'עברית']
  for (var i = 0; i < navLabels.length; i++) {
    var t = makeText(navLabels[i], 16, 'Regular', C.white)
    nav.appendChild(t)
  }

  hdr.appendChild(logo)
  hdr.appendChild(nav)
  return hdr
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE HEADER  (title + icon)
// ─────────────────────────────────────────────────────────────────────────────
function buildPageHeader(cardW) {
  var row = figma.createFrame()
  row.name = 'PageHeader'
  row.resize(cardW, 84)
  row.fills = []
  row.layoutMode = 'HORIZONTAL'
  row.primaryAxisAlignItems = 'SPACE_BETWEEN'
  row.counterAxisAlignItems = 'MIN'
  row.itemSpacing = 16
  row.primaryAxisSizingMode = 'FIXED'
  row.counterAxisSizingMode = 'FIXED'

  var title = makeText('פניות ושירות הציבור', 20, 'Regular', C.navy)
  title.lineHeight = { value: 30, unit: 'PIXELS' }
  title.textAutoResize = 'WIDTH_AND_HEIGHT'

  var icon = figma.createFrame()
  icon.name = 'PageIcon [60×60]'
  icon.resize(60, 60)
  icon.cornerRadius = 8
  icon.fills = solid({ r: 0.835, g: 0.855, b: 0.882 })
  icon.primaryAxisSizingMode = 'FIXED'
  icon.counterAxisSizingMode = 'FIXED'

  row.appendChild(title)
  row.appendChild(icon)
  return row
}

// ─────────────────────────────────────────────────────────────────────────────
// AI BADGE
// ─────────────────────────────────────────────────────────────────────────────
function buildAIBadge() {
  var badge = figma.createFrame()
  badge.name = 'AIBadge [52×52]'
  badge.resize(52, 52)
  badge.cornerRadius = 26
  badge.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [
      { position: 0, color: { r: 0.008, g: 0.373, b: 0.859, a: 1 } },
      { position: 1, color: { r: 0.043, g: 0.212, b: 0.408, a: 1 } },
    ],
  }]
  shadow(badge, 2, 10, 0.28, C.navy.r, C.navy.g, C.navy.b)
  badge.primaryAxisSizingMode = 'FIXED'
  badge.counterAxisSizingMode = 'FIXED'
  return badge
}

// ─────────────────────────────────────────────────────────────────────────────
// HEADING GROUP
// ─────────────────────────────────────────────────────────────────────────────
function buildHeadingGroup(innerW) {
  var group = figma.createFrame()
  group.name = 'HeadingGroup'
  group.layoutMode = 'VERTICAL'
  group.itemSpacing = 8
  group.fills = []
  group.counterAxisAlignItems = 'CENTER'
  group.primaryAxisSizingMode = 'AUTO'
  group.counterAxisSizingMode = 'FIXED'
  group.resize(innerW, 10)

  var heading = makeText('עוזר פניות הציבור | מכוון אותך למקום הנכון', 24, 'Bold', C.navy)
  heading.textAlignHorizontal = 'CENTER'
  heading.lineHeight = { value: 36, unit: 'PIXELS' }
  heading.textAutoResize = 'HEIGHT'
  heading.resize(innerW, 36)

  var sub = makeText('כדי להבטיח מענה מהיר ומדויק ללא המתנה, הטמענו מערכת AI המנתבת את פנייתך ישירות לגורם הרלוונטי', 16, 'Regular', C.midBlue)
  sub.textAlignHorizontal = 'CENTER'
  sub.lineHeight = { value: 26, unit: 'PIXELS' }
  sub.textAutoResize = 'HEIGHT'
  sub.resize(innerW, 26)

  group.appendChild(heading)
  group.appendChild(sub)
  return group
}

// ─────────────────────────────────────────────────────────────────────────────
// SEARCH CONTAINER
// ─────────────────────────────────────────────────────────────────────────────
function buildSearchContainer(innerW) {
  var outer = figma.createFrame()
  outer.name = 'SearchContainer'
  outer.resize(innerW, 10)
  outer.cornerRadius = 8
  outer.fills = solid(C.inputBg)
  outer.strokes = solid(C.inputBorder)
  outer.strokeWeight = 1
  outer.strokeAlign = 'INSIDE'
  outer.layoutMode = 'VERTICAL'
  outer.paddingTop = 16
  outer.paddingBottom = 16
  outer.paddingLeft = 16
  outer.paddingRight = 16
  outer.itemSpacing = 8
  outer.primaryAxisSizingMode = 'AUTO'
  outer.counterAxisSizingMode = 'FIXED'

  // Placeholder text
  var placeholder = makeText('תארו את נושא הפנייה שלכם לצורך הכוונה לטופס המתאים...', 16, 'Regular', C.placeholder)
  placeholder.textAutoResize = 'HEIGHT'
  placeholder.resize(innerW - 32, 48)

  // Divider
  var divider = figma.createLine()
  divider.resize(innerW - 32, 0)
  divider.strokes = solid(C.divider)
  divider.strokeWeight = 1

  // Bottom row
  var bottomRow = figma.createFrame()
  bottomRow.name = 'BottomRow'
  bottomRow.layoutMode = 'HORIZONTAL'
  bottomRow.primaryAxisAlignItems = 'SPACE_BETWEEN'
  bottomRow.counterAxisAlignItems = 'CENTER'
  bottomRow.fills = []
  bottomRow.resize(innerW - 32, 38)
  bottomRow.primaryAxisSizingMode = 'FIXED'
  bottomRow.counterAxisSizingMode = 'FIXED'

  var charCount = makeText('0/200', 12, 'Regular', C.charCount)

  // Search button
  var btn = figma.createFrame()
  btn.name = 'SearchButton'
  btn.resize(10, 38)
  btn.cornerRadius = 8
  btn.fills = solid(C.brand)
  btn.layoutMode = 'HORIZONTAL'
  btn.primaryAxisAlignItems = 'CENTER'
  btn.counterAxisAlignItems = 'CENTER'
  btn.paddingLeft = 20
  btn.paddingRight = 20
  btn.itemSpacing = 8
  btn.primaryAxisSizingMode = 'AUTO'
  btn.counterAxisSizingMode = 'FIXED'
  var btnTxt = makeText('חיפוש', 14, 'Medium', C.white)
  btn.appendChild(btnTxt)

  bottomRow.appendChild(charCount)
  bottomRow.appendChild(btn)

  outer.appendChild(placeholder)
  outer.appendChild(divider)
  outer.appendChild(bottomRow)
  return outer
}

// ─────────────────────────────────────────────────────────────────────────────
// QUICK TOPICS SECTION
// ─────────────────────────────────────────────────────────────────────────────
function buildQuickTopics(innerW) {
  var colW = Math.floor((innerW - 12) / 2)
  var labels = [
    '"בירור על סיוע בשכר דירה לעולים חדשים"',
    '"רוצה לבדוק זכאות למחיר מטרה"',
    '"רוצה לברר לגבי קבלת רישיון קבלן"',
    '"רוצה לקבל דירה בדיור ציבורי"',
  ]

  var section = figma.createFrame()
  section.name = 'QuickTopicsSection'
  section.layoutMode = 'VERTICAL'
  section.itemSpacing = 12
  section.fills = []
  section.primaryAxisSizingMode = 'AUTO'
  section.counterAxisSizingMode = 'FIXED'
  section.resize(innerW, 10)

  var sectionLabel = makeText('דוגמאות לפניות נפוצות:', 14, 'Medium', C.mutedBlue)
  sectionLabel.textAutoResize = 'WIDTH_AND_HEIGHT'
  section.appendChild(sectionLabel)

  // 2-col grid using horizontal frame with wrap
  var grid = figma.createFrame()
  grid.name = 'TopicsGrid [2-col]'
  grid.layoutMode = 'HORIZONTAL'
  grid.layoutWrap = 'WRAP'
  grid.itemSpacing = 12
  grid.counterAxisSpacing = 12
  grid.fills = []
  grid.resize(innerW, 10)
  grid.primaryAxisSizingMode = 'FIXED'
  grid.counterAxisSizingMode = 'AUTO'

  for (var i = 0; i < labels.length; i++) {
    var card = figma.createFrame()
    card.name = 'TopicCard / Default'
    card.resize(colW, 60)
    card.cornerRadius = 8
    card.fills = solid(C.white)
    card.strokes = solid(C.cardBorder)
    card.strokeWeight = 1
    card.strokeAlign = 'INSIDE'
    card.layoutMode = 'HORIZONTAL'
    card.primaryAxisAlignItems = 'CENTER'
    card.counterAxisAlignItems = 'CENTER'
    card.paddingLeft = 16
    card.paddingRight = 16
    card.paddingTop = 12
    card.paddingBottom = 12
    card.primaryAxisSizingMode = 'FIXED'
    card.counterAxisSizingMode = 'FIXED'

    var lbl = makeText(labels[i], 14, 'Regular', C.navy)
    lbl.textAutoResize = 'HEIGHT'
    lbl.resize(colW - 36, 20)
    card.appendChild(lbl)

    grid.appendChild(card)
  }

  section.appendChild(grid)
  return section
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT SPECS PANEL  (off-canvas, shows states for handoff reference)
// ─────────────────────────────────────────────────────────────────────────────
function buildSpecsPanel() {
  var panel = figma.createFrame()
  panel.name = '📋 Component Specs'
  panel.layoutMode = 'VERTICAL'
  panel.itemSpacing = 32
  panel.paddingTop = 32
  panel.paddingBottom = 32
  panel.paddingLeft = 32
  panel.paddingRight = 32
  panel.fills = solid({ r: 0.13, g: 0.13, b: 0.15 })
  panel.primaryAxisSizingMode = 'AUTO'
  panel.counterAxisSizingMode = 'AUTO'

  // ── SearchButton states ──
  var btnSection = figma.createFrame()
  btnSection.name = 'SearchButton States'
  btnSection.layoutMode = 'VERTICAL'
  btnSection.itemSpacing = 8
  btnSection.fills = []
  btnSection.primaryAxisSizingMode = 'AUTO'
  btnSection.counterAxisSizingMode = 'AUTO'

  var btnTitle = makeText('SearchButton', 14, 'Bold', C.white)
  btnSection.appendChild(btnTitle)

  var btnRow = figma.createFrame()
  btnRow.name = 'States Row'
  btnRow.layoutMode = 'HORIZONTAL'
  btnRow.itemSpacing = 12
  btnRow.fills = []
  btnRow.primaryAxisSizingMode = 'AUTO'
  btnRow.counterAxisSizingMode = 'AUTO'

  var btnStates = [
    { name: 'Default',  bg: C.brand,         txt: C.white },
    { name: 'Hover',    bg: C.brandHover,     txt: C.white },
    { name: 'Active',   bg: C.brandActive,    txt: C.white },
    { name: 'Disabled', bg: C.brandDisabled,  txt: C.midBlue },
    { name: 'Focus',    bg: C.brand,          txt: C.white },
  ]

  for (var i = 0; i < btnStates.length; i++) {
    var state = btnStates[i]
    var btnFrame = figma.createFrame()
    btnFrame.name = 'State=' + state.name
    btnFrame.resize(10, 38)
    btnFrame.cornerRadius = 8
    btnFrame.fills = solid(state.bg)
    btnFrame.layoutMode = 'VERTICAL'
    btnFrame.primaryAxisAlignItems = 'CENTER'
    btnFrame.counterAxisAlignItems = 'CENTER'
    btnFrame.paddingLeft = 20
    btnFrame.paddingRight = 20
    btnFrame.primaryAxisSizingMode = 'AUTO'
    btnFrame.counterAxisSizingMode = 'FIXED'
    if (state.name === 'Focus') {
      btnFrame.strokes = solid(C.brand)
      btnFrame.strokeWeight = 2
      btnFrame.strokeAlign = 'OUTSIDE'
    }
    var btnLabel = makeText('חיפוש', 14, 'Medium', state.txt)
    btnFrame.appendChild(btnLabel)
    btnRow.appendChild(btnFrame)
  }

  btnSection.appendChild(btnRow)
  panel.appendChild(btnSection)

  // ── TopicCard states ──
  var cardSection = figma.createFrame()
  cardSection.name = 'TopicCard States'
  cardSection.layoutMode = 'VERTICAL'
  cardSection.itemSpacing = 8
  cardSection.fills = []
  cardSection.primaryAxisSizingMode = 'AUTO'
  cardSection.counterAxisSizingMode = 'AUTO'

  var cardTitle = makeText('TopicCard', 14, 'Bold', C.white)
  cardSection.appendChild(cardTitle)

  var cardRow = figma.createFrame()
  cardRow.name = 'States Row'
  cardRow.layoutMode = 'HORIZONTAL'
  cardRow.itemSpacing = 12
  cardRow.fills = []
  cardRow.primaryAxisSizingMode = 'AUTO'
  cardRow.counterAxisSizingMode = 'AUTO'

  var cardStates = [
    { name: 'Default', bg: C.white,                               border: C.cardBorder },
    { name: 'Hover',   bg: { r: 0.941, g: 0.969, b: 1.000 },     border: C.brand      },
    { name: 'Active',  bg: { r: 0.922, g: 0.953, b: 1.000 },     border: C.brandHover },
    { name: 'Focus',   bg: C.white,                               border: C.brand      },
  ]

  for (var j = 0; j < cardStates.length; j++) {
    var cs = cardStates[j]
    var cardFrame = figma.createFrame()
    cardFrame.name = 'State=' + cs.name
    cardFrame.resize(220, 60)
    cardFrame.cornerRadius = 8
    cardFrame.fills = solid(cs.bg)
    cardFrame.strokes = solid(cs.border)
    cardFrame.strokeWeight = cs.name === 'Focus' ? 2 : 1
    cardFrame.strokeAlign = 'INSIDE'
    cardFrame.layoutMode = 'HORIZONTAL'
    cardFrame.primaryAxisAlignItems = 'CENTER'
    cardFrame.counterAxisAlignItems = 'CENTER'
    cardFrame.paddingLeft = 16
    cardFrame.paddingRight = 16
    cardFrame.paddingTop = 12
    cardFrame.paddingBottom = 12
    cardFrame.primaryAxisSizingMode = 'FIXED'
    cardFrame.counterAxisSizingMode = 'FIXED'
    var cardLbl = makeText('"סיוע בשכר דירה"', 14, 'Regular', C.navy)
    cardLbl.textAutoResize = 'HEIGHT'
    cardLbl.resize(180, 20)
    cardFrame.appendChild(cardLbl)
    cardRow.appendChild(cardFrame)
  }

  cardSection.appendChild(cardRow)
  panel.appendChild(cardSection)

  // ── AIBadge sizes ──
  var badgeSection = figma.createFrame()
  badgeSection.name = 'AIBadge Sizes'
  badgeSection.layoutMode = 'VERTICAL'
  badgeSection.itemSpacing = 8
  badgeSection.fills = []
  badgeSection.primaryAxisSizingMode = 'AUTO'
  badgeSection.counterAxisSizingMode = 'AUTO'

  var badgeTitle = makeText('AIBadge', 14, 'Bold', C.white)
  badgeSection.appendChild(badgeTitle)

  var badgeRow = figma.createFrame()
  badgeRow.name = 'Sizes Row'
  badgeRow.layoutMode = 'HORIZONTAL'
  badgeRow.itemSpacing = 16
  badgeRow.counterAxisAlignItems = 'CENTER'
  badgeRow.fills = []
  badgeRow.primaryAxisSizingMode = 'AUTO'
  badgeRow.counterAxisSizingMode = 'AUTO'

  var badgeSizes = [52, 44]
  var badgeNames = ['Desktop', 'Mobile']
  for (var k = 0; k < badgeSizes.length; k++) {
    var d = badgeSizes[k]
    var badge = figma.createFrame()
    badge.name = 'Size=' + badgeNames[k] + ' (' + d + 'px)'
    badge.resize(d, d)
    badge.cornerRadius = d / 2
    badge.fills = [{
      type: 'GRADIENT_LINEAR',
      gradientTransform: [[1, 0, 0], [0, 1, 0]],
      gradientStops: [
        { position: 0, color: { r: 0.008, g: 0.373, b: 0.859, a: 1 } },
        { position: 1, color: { r: 0.043, g: 0.212, b: 0.408, a: 1 } },
      ],
    }]
    shadow(badge, 2, 10, 0.28, C.navy.r, C.navy.g, C.navy.b)
    badge.primaryAxisSizingMode = 'FIXED'
    badge.counterAxisSizingMode = 'FIXED'
    badgeRow.appendChild(badge)
  }

  badgeSection.appendChild(badgeRow)
  panel.appendChild(badgeSection)

  // ── InfoLinkButton states ──────────────────────────────────────────────────
  var infoSection = figma.createFrame()
  infoSection.name = 'InfoLinkButton States'
  infoSection.layoutMode = 'VERTICAL'
  infoSection.itemSpacing = 8
  infoSection.fills = []
  infoSection.primaryAxisSizingMode = 'AUTO'
  infoSection.counterAxisSizingMode = 'AUTO'

  var infoTitle = makeText('InfoLinkButton', 14, 'Bold', C.white)
  infoSection.appendChild(infoTitle)

  var infoSubtitle = makeText('border-radius:8  border:0.56px #C3CFE7  pad:0 16  gap:12  h:48', 11, 'Regular', { r: 0.7, g: 0.7, b: 0.7 })
  infoSection.appendChild(infoSubtitle)

  var infoCol = figma.createFrame()
  infoCol.name = 'States'
  infoCol.layoutMode = 'VERTICAL'
  infoCol.itemSpacing = 8
  infoCol.fills = []
  infoCol.primaryAxisSizingMode = 'AUTO'
  infoCol.counterAxisSizingMode = 'AUTO'

  var infoStates = [
    { name: 'Default', bg: C.white,    border: C.linkBorder, bw: 0.56 },
    { name: 'Hover',   bg: C.bg,       border: C.brand,      bw: 0.56 },
    { name: 'Focus',   bg: C.white,    border: C.brand,      bw: 2    },
  ]

  for (var il = 0; il < infoStates.length; il++) {
    var ils = infoStates[il]
    var ilRow = figma.createFrame()
    ilRow.name = 'State=' + ils.name
    ilRow.resize(643, 48)
    ilRow.cornerRadius = 8
    ilRow.fills = solid(ils.bg)
    ilRow.strokes = solid(ils.border)
    ilRow.strokeWeight = ils.bw
    ilRow.strokeAlign = 'INSIDE'
    ilRow.layoutMode = 'HORIZONTAL'
    ilRow.counterAxisAlignItems = 'CENTER'
    ilRow.paddingLeft = 16
    ilRow.paddingRight = 16
    ilRow.itemSpacing = 12
    ilRow.primaryAxisSizingMode = 'FIXED'
    ilRow.counterAxisSizingMode = 'FIXED'

    // External-link icon placeholder (RTL start = left side)
    var ilIconExt = figma.createFrame()
    ilIconExt.name = 'Icon/ExternalLink [14×14]'
    ilIconExt.resize(14, 14)
    ilIconExt.cornerRadius = 2
    ilIconExt.fills = solid(C.brand, 0.45)
    ilIconExt.primaryAxisSizingMode = 'FIXED'
    ilIconExt.counterAxisSizingMode = 'FIXED'

    // Label
    var ilLabel = makeText('סיוע בשכר דירה - מדריך', 16, 'Medium', C.brand)
    ilLabel.textDecoration = 'UNDERLINE'
    ilLabel.textAutoResize = 'WIDTH_AND_HEIGHT'

    // Doc icon placeholder (RTL end = right side)
    var ilIconDoc = figma.createFrame()
    ilIconDoc.name = 'Icon/Document [18×18]'
    ilIconDoc.resize(18, 18)
    ilIconDoc.cornerRadius = 2
    ilIconDoc.fills = solid(C.brand, 0.25)
    ilIconDoc.primaryAxisSizingMode = 'FIXED'
    ilIconDoc.counterAxisSizingMode = 'FIXED'

    ilRow.appendChild(ilIconExt)
    ilRow.appendChild(ilLabel)
    ilRow.appendChild(ilIconDoc)
    infoCol.appendChild(ilRow)
  }

  infoSection.appendChild(infoCol)
  panel.appendChild(infoSection)

  // ── CtaPrimaryButton states ────────────────────────────────────────────────
  var ctaSection = figma.createFrame()
  ctaSection.name = 'CtaPrimaryButton States'
  ctaSection.layoutMode = 'VERTICAL'
  ctaSection.itemSpacing = 8
  ctaSection.fills = []
  ctaSection.primaryAxisSizingMode = 'AUTO'
  ctaSection.counterAxisSizingMode = 'AUTO'

  var ctaTitle = makeText('CtaPrimaryButton', 14, 'Bold', C.white)
  ctaSection.appendChild(ctaTitle)

  var ctaSubtitle = makeText('border-radius:8  h:50  bg:#0068F5  font:Medium 14  text:white', 11, 'Regular', { r: 0.7, g: 0.7, b: 0.7 })
  ctaSection.appendChild(ctaSubtitle)

  var ctaCol = figma.createFrame()
  ctaCol.name = 'States'
  ctaCol.layoutMode = 'VERTICAL'
  ctaCol.itemSpacing = 8
  ctaCol.fills = []
  ctaCol.primaryAxisSizingMode = 'AUTO'
  ctaCol.counterAxisSizingMode = 'AUTO'

  var ctaStates = [
    { name: 'Default',  bg: C.brand,                                  txt: C.white   },
    { name: 'Hover',    bg: C.brandHover,                             txt: C.white   },
    { name: 'Active',   bg: C.brandActive,                            txt: C.white   },
    { name: 'Disabled', bg: { r: 0.941, g: 0.953, b: 0.965 },        txt: C.midBlue },
    { name: 'Focus',    bg: C.brand,                                  txt: C.white   },
  ]

  for (var ct = 0; ct < ctaStates.length; ct++) {
    var cts = ctaStates[ct]
    var ctaFrame = figma.createFrame()
    ctaFrame.name = 'State=' + cts.name
    ctaFrame.resize(643, 50)
    ctaFrame.cornerRadius = 8
    ctaFrame.fills = solid(cts.bg)
    ctaFrame.layoutMode = 'HORIZONTAL'
    ctaFrame.primaryAxisAlignItems = 'CENTER'
    ctaFrame.counterAxisAlignItems = 'CENTER'
    ctaFrame.itemSpacing = 12
    ctaFrame.primaryAxisSizingMode = 'FIXED'
    ctaFrame.counterAxisSizingMode = 'FIXED'
    if (cts.name === 'Focus') {
      ctaFrame.strokes = solid(C.brand)
      ctaFrame.strokeWeight = 2
      ctaFrame.strokeAlign = 'OUTSIDE'
    }

    var ctaLabel = makeText('להגשת פניה בנושא סיוע בדיור', 14, 'Medium', cts.txt)
    ctaLabel.textAutoResize = 'WIDTH_AND_HEIGHT'

    var ctaIcon = figma.createFrame()
    ctaIcon.name = 'Icon/ExternalLink [18×18]'
    ctaIcon.resize(18, 18)
    ctaIcon.cornerRadius = 2
    ctaIcon.fills = solid(cts.txt, 0.5)
    ctaIcon.primaryAxisSizingMode = 'FIXED'
    ctaIcon.counterAxisSizingMode = 'FIXED'

    ctaFrame.appendChild(ctaLabel)
    ctaFrame.appendChild(ctaIcon)
    ctaCol.appendChild(ctaFrame)
  }

  ctaSection.appendChild(ctaCol)
  panel.appendChild(ctaSection)

  return panel
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN S1 FRAME
// ─────────────────────────────────────────────────────────────────────────────
async function buildS1() {
  var SCREEN_W = 1440
  var CARD_W   = 780
  var INNER_W  = CARD_W - 64  // px-32 each side

  var screen = figma.createFrame()
  screen.name = 'S1 – מסך פתיחה'
  screen.resize(SCREEN_W, 900)
  screen.fills = solid(C.bg)
  screen.layoutMode = 'VERTICAL'
  screen.primaryAxisSizingMode = 'AUTO'
  screen.counterAxisSizingMode = 'FIXED'
  screen.itemSpacing = 0

  // 1. Header
  screen.appendChild(buildHeader(SCREEN_W))

  // 2. Page content area
  var pageContent = figma.createFrame()
  pageContent.name = 'PageContent'
  pageContent.resize(SCREEN_W, 10)
  pageContent.fills = solid(C.bg)
  pageContent.layoutMode = 'VERTICAL'
  pageContent.primaryAxisAlignItems = 'MIN'
  pageContent.counterAxisAlignItems = 'CENTER'
  pageContent.paddingTop = 24
  pageContent.paddingBottom = 48
  pageContent.itemSpacing = 24
  pageContent.primaryAxisSizingMode = 'AUTO'
  pageContent.counterAxisSizingMode = 'FIXED'

  // Page header
  pageContent.appendChild(buildPageHeader(CARD_W))

  // Main card
  var card = figma.createFrame()
  card.name = 'MainCard'
  card.resize(CARD_W, 10)
  card.cornerRadius = 16
  card.fills = solid(C.white)
  shadow(card, 4, 16, 0.13, 0.024, 0.302, 0.678)
  card.layoutMode = 'VERTICAL'
  card.paddingTop = 32
  card.paddingBottom = 32
  card.paddingLeft = 32
  card.paddingRight = 32
  card.itemSpacing = 24
  card.primaryAxisSizingMode = 'AUTO'
  card.counterAxisSizingMode = 'FIXED'
  card.counterAxisAlignItems = 'CENTER'

  card.appendChild(buildAIBadge())
  card.appendChild(buildHeadingGroup(INNER_W))
  card.appendChild(buildSearchContainer(INNER_W))
  card.appendChild(buildQuickTopics(INNER_W))

  pageContent.appendChild(card)
  screen.appendChild(pageContent)

  return screen
}

// ─────────────────────────────────────────────────────────────────────────────
// ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────
async function main() {
  figma.notify('טוען פונטים...')
  await loadFonts()

  figma.notify('בונה S1...')

  // Build S1 screen
  var s1 = await buildS1()
  s1.x = 0
  s1.y = 0

  // Build specs panel (component states reference)
  var specs = buildSpecsPanel()
  specs.x = -1200
  specs.y = 0

  figma.currentPage.selection = [s1]
  figma.viewport.scrollAndZoomIntoView([s1, specs])

  figma.notify('S1 נוצר בהצלחה! Panel with component states on the left.', { timeout: 4000 })
  figma.closePlugin()
}

main().catch(function(err) {
  figma.notify('Error: ' + err.message, { error: true })
  figma.closePlugin()
})
