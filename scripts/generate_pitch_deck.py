import os
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    PageBreak,
    KeepTogether,
    HRFlowable,
    Image,
)
from reportlab.pdfgen import canvas

# Define brand color palette
PRIMARY = colors.HexColor("#E41D2D")       # BiteKeep Cranberry Red
PRIMARY_LIGHT = colors.HexColor("#FDF2F2") # Tinted Cranberry
DARK = colors.HexColor("#1B1B1B")          # Charcoal / Ebony
DARK_PANEL = colors.HexColor("#262626")    # Rich Dark
SECONDARY = colors.HexColor("#397A52")    # Sage / Fresh Produce Green
SECONDARY_LIGHT = colors.HexColor("#F0F7F3") # Soft Green Tint
ACCENT_AMBER = colors.HexColor("#D97706") # Amber / Warning
AMBER_LIGHT = colors.HexColor("#FFFBEB")  # Soft Amber Tint
BG_LIGHT = colors.HexColor("#F9F8F6")     # Warm Soft Off-White
TEXT_MUTED = colors.HexColor("#555555")   # Muted Slate
BORDER_LIGHT = colors.HexColor("#E2E0DB") # Border Gray
WHITE = colors.HexColor("#FFFFFF")

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to dynamically calculate and print total page count:
    'Page X of Y' on every page footer.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        
        # Don't draw header/footer on cover page (page 1)
        if self._pageNumber > 1:
            # Running Header
            self.setFont("Helvetica-Bold", 8)
            self.setFillColor(PRIMARY)
            self.drawString(54, 792, "BITEKEEP")
            self.setFont("Helvetica", 8)
            self.setFillColor(TEXT_MUTED)
            self.drawString(104, 792, "|   Scalar Hackathon Round 2 Submission — Everyday Access for All")
            
            self.setStrokeColor(BORDER_LIGHT)
            self.setLineWidth(0.75)
            self.line(54, 784, 541, 784)
            
            # Running Footer
            self.line(54, 45, 541, 45)
            self.setFont("Helvetica", 8)
            self.setFillColor(TEXT_MUTED)
            self.drawString(54, 32, "BiteKeep — Voice-First Kitchen Intelligence (GitHub: ReZo-s4m/BiteKeep)")
            page_text = f"Page {self._pageNumber} of {page_count}"
            self.drawRightString(541, 32, page_text)
            
        self.restoreState()


def build_pitch_deck(filename="BiteKeep_Executive_Pitch_Deck.pdf"):
    # Margins: 0.75 in (54 pt) left/right, top 58 pt, bottom 54 pt
    doc = SimpleDocTemplate(
        filename,
        pagesize=A4,
        leftMargin=54,
        rightMargin=54,
        topMargin=58,
        bottomMargin=54,
    )

    styles = getSampleStyleSheet()

    # Custom typography hierarchy
    title_style = ParagraphStyle(
        "CoverTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=30,
        leading=36,
        textColor=DARK,
        spaceAfter=6,
    )

    tagline_style = ParagraphStyle(
        "CoverTagline",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=14,
        leading=18,
        textColor=PRIMARY,
        spaceAfter=15,
    )

    h1_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=DARK,
        spaceAfter=4,
    )

    h2_style = ParagraphStyle(
        "SubSectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=15,
        textColor=DARK,
        spaceAfter=3,
    )

    subtitle_style = ParagraphStyle(
        "SectionSub",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=13,
        textColor=TEXT_MUTED,
        spaceAfter=10,
    )

    body_style = ParagraphStyle(
        "BodyDark",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=DARK,
    )

    body_muted = ParagraphStyle(
        "BodyMuted",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8,
        leading=11,
        textColor=TEXT_MUTED,
    )

    bold_label = ParagraphStyle(
        "BoldLabel",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8.5,
        leading=11.5,
        textColor=DARK,
    )

    white_body = ParagraphStyle(
        "WhiteBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=WHITE,
    )

    white_heading = ParagraphStyle(
        "WhiteHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=15,
        textColor=WHITE,
    )

    callout_text = ParagraphStyle(
        "CalloutText",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=DARK,
    )

    table_header = ParagraphStyle(
        "TableHeader",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8,
        leading=10,
        textColor=DARK,
    )

    table_cell = ParagraphStyle(
        "TableCell",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=10,
        textColor=DARK,
    )

    story = []

    # =========================================================================
    # SLIDE 1: COVER SLIDE
    # =========================================================================
    story.append(Spacer(1, 20))
    story.append(Paragraph("BiteKeep", title_style))
    story.append(Paragraph("&ldquo;Your kitchen remembers. You just talk.&rdquo;", tagline_style))
    story.append(HRFlowable(width="100%", thickness=2.5, color=PRIMARY, spaceAfter=14))

    overview_box = [
        [
            Paragraph("<b>Challenge Theme</b>", bold_label),
            Paragraph("<b>Scalar Hackathon Round 2: Everyday Access for All</b>", body_style),
        ],
        [
            Paragraph("<b>Core Thesis</b>", bold_label),
            Paragraph("Household food waste in Indian homes is a product of chaotic pantry friction. Manual inventory apps fail because typing after grocery shopping is abandoned within days. BiteKeep turns speaking into structured kitchen intelligence—zero typing required.", body_style),
        ],
        [
            Paragraph("<b>Multilingual Scope</b>", bold_label),
            Paragraph("Native voice-first interaction across <b>English</b>, <b>Hinglish</b> (<i>'Doodh aur tamatar add karo'</i>), and <b>Telugu</b> (<i>'పాలకూర మరియు టమోటాలు'</i>).", body_style),
        ],
        [
            Paragraph("<b>Repository & Deliverable</b>", bold_label),
            Paragraph("<b>GitHub:</b> <font color='#E41D2D'>https://github.com/ReZo-s4m/BiteKeep</font> (Public, zero API secrets needed to build & run offline fallback). Full test suite with 21/21 integration tests passing.", body_style),
        ],
    ]
    t_overview = Table(overview_box, colWidths=[120, 367])
    t_overview.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 7),
        ("BOTTOMPADDING", (0,0), (-1,-1), 7),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_overview)
    story.append(Spacer(1, 14))

    # Hero visual preview
    if os.path.exists("docs/screenshots/overview-hero.jpg"):
        img_hero = Image("docs/screenshots/overview-hero.jpg", width=487, height=210)
        story.append(img_hero)
    story.append(Spacer(1, 10))

    banner_table = Table([[
        Paragraph(
            "<b>Key Hackathon Highlights:</b> Voice-First Groceries Intake &bull; Gemini 3.1 Flash-Lite AI Copilot &bull; Multi-Day Rescue Engine &bull; Duplicate-Free Kirana WhatsApp Orders &bull; Works 100% Offline with Local Fallback",
            white_body
        )
    ]], colWidths=[487])
    banner_table.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), DARK),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 8),
        ("BOTTOMPADDING", (0,0), (-1,-1), 8),
        ("LEFTPADDING", (0,0), (-1,-1), 12),
        ("RIGHTPADDING", (0,0), (-1,-1), 12),
    ]))
    story.append(banner_table)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 2: THE REAL PROBLEM IN INDIAN KITCHENS
    # =========================================================================
    story.append(Paragraph("The Problem in Indian Kitchens", h1_style))
    story.append(Paragraph("Food waste is not intentional—it is a friction problem created by busy urban routines.", subtitle_style))
    story.append(Spacer(1, 4))

    problem_cards = [
        [
            Paragraph("<b>1. The Hidden Spoilage Trap</b>", bold_label),
            Paragraph("<b>2. The Typing Friction Barrier</b>", bold_label),
        ],
        [
            Paragraph("Indian cooking relies heavily on highly perishable staples: fresh milk, paneer, coriander, spinach, and tomatoes. Groceries get pushed to the back of the refrigerator or pantry shelves and spoil silently before anyone remembers to cook them.", body_style),
            Paragraph("Every existing grocery app demands manual data entry: barcode scanning, selecting dropdowns, and typing weights. When returning home tired with grocery bags, nobody wants to type. Manual apps are abandoned almost immediately.", body_style),
        ],
        [
            Paragraph("<b>3. Accidental Duplicate Purchases</b>", bold_label),
            Paragraph("<b>4. Messy Kitchen Disconnect</b>", bold_label),
        ],
        [
            Paragraph("When family members head to the local Kirana store or open quick-commerce apps, they guess what is already stocked at home. Households routinely repurchase staples they already own while older items expire unnoticed.", body_style),
            Paragraph("Cooking is a hands-on activity involving water, oil, turmeric, and flour. Home cooks cannot operate touchscreens with messy hands to check recipe steps, substitution ideas, or ingredient quantities.", body_style),
        ],
    ]
    t_prob = Table(problem_cards, colWidths=[238, 239])
    t_prob.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 7),
        ("BOTTOMPADDING", (0,0), (-1,-1), 7),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_prob)
    story.append(Spacer(1, 14))

    story.append(Paragraph("How Indian Kitchen Realities Differ From Western Apps", h2_style))
    story.append(Spacer(1, 2))

    comparison_data = [
        [
            Paragraph("<b>Dimension</b>", table_header),
            Paragraph("<b>Typical Western Pantry App</b>", table_header),
            Paragraph("<b>Indian Reality & BiteKeep Approach</b>", table_header),
        ],
        [
            Paragraph("<b>Input Mechanism</b>", table_cell),
            Paragraph("Barcode scanning of pre-packaged boxes.", table_cell),
            Paragraph("<b>Voice-First Speech:</b> Loose vegetables, unpackaged dairy, and Kirana bags have no barcodes.", table_cell),
        ],
        [
            Paragraph("<b>Language Reality</b>", table_cell),
            Paragraph("Monolingual English interfaces.", table_cell),
            Paragraph("<b>Multilingual / Code-Mixed:</b> Natural Hinglish and Telugu voice commands natively understood.", table_cell),
        ],
        [
            Paragraph("<b>Ordering Channel</b>", table_cell),
            Paragraph("Amazon / Supermarket API checkout.", table_cell),
            Paragraph("<b>WhatsApp Kirana Restock:</b> Formatted order messages sent directly to neighbourhood grocers.", table_cell),
        ],
        [
            Paragraph("<b>Cooking Style</b>", table_cell),
            Paragraph("Rigid, single-serving Western recipes.", table_cell),
            Paragraph("<b>Rescue Meals:</b> Curries, cutlets, and stir-fries designed dynamically around expiring items.", table_cell),
        ],
    ]
    t_comp = Table(comparison_data, colWidths=[100, 185, 202])
    t_comp.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), PRIMARY_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 5),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ]))
    story.append(t_comp)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 3: TARGET USERS & WHY VOICE MATTERS
    # =========================================================================
    story.append(Paragraph("Target Users & Why Voice Matters", h1_style))
    story.append(Paragraph("Voice is not a gimmick in a kitchen—it is the only frictionless human interface.", subtitle_style))
    story.append(Spacer(1, 4))

    persona_cards = [
        [
            Paragraph("<b>Persona 1: Busy Working Couples</b>", bold_label),
            Paragraph("<b>Persona 2: Multi-Generational Families</b>", bold_label),
        ],
        [
            Paragraph("<b>Scenario:</b> Arrive home at 8:00 PM with grocery bags.<br/><b>Pain:</b> No time to log items or plan meals; produce goes bad.<br/><b>Voice Fix:</b> Unpack bags while saying: <i>'I bought 1L milk, paneer, and 4 tomatoes'</i>. Done in 4 seconds.", body_style),
            Paragraph("<b>Scenario:</b> Elders and homemakers managing kitchen daily.<br/><b>Pain:</b> Uncomfortable with complex English menus and forms.<br/><b>Voice Fix:</b> Speak naturally in native Telugu or Hinglish (<i>'పాలకూర మరియు టమోటాలు'</i>) with audio confirmations.", body_style),
        ],
        [
            Paragraph("<b>Persona 3: The Active Home Cook</b>", bold_label),
            Paragraph("<b>Persona 4: The Budget-Conscious Household</b>", bold_label),
        ],
        [
            Paragraph("<b>Scenario:</b> In the middle of sautéing onions on high heat.<br/><b>Pain:</b> Missing cream or paneer; hands are wet with water and oil.<br/><b>Voice Fix:</b> Tap the floating Byte AI orb or ask: <i>'What can I substitute for cream?'</i> Instant spoken answer.", body_style),
            Paragraph("<b>Scenario:</b> Kirana shopping trips every weekend.<br/><b>Pain:</b> Accidental duplicate buys waste Rs. 1,200–Rs. 1,500/month.<br/><b>Voice Fix:</b> WhatsApp Kirana restock checks live pantry before drafting order text with duplicate warnings.", body_style),
        ],
    ]
    t_persona = Table(persona_cards, colWidths=[238, 239])
    t_persona.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 7),
        ("BOTTOMPADDING", (0,0), (-1,-1), 7),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_persona)
    story.append(Spacer(1, 14))

    why_voice_box = [
        [
            Paragraph("<b>Why Voice-First Fits 'Everyday Access for All'</b>", bold_label),
        ],
        [
            Paragraph(
                "1. <b>Zero Literacy/Typing Barrier:</b> Older family members or non-tech-savvy cooks who struggle with complex form inputs can speak to their kitchen naturally.<br/>"
                "2. <b>Zero In-Kitchen Distraction:</b> Wet or flour-covered hands never need to touch screens. Audio narration reads recipe instructions aloud.<br/>"
                "3. <b>Zero Barrier to Daily Habit:</b> Speaking takes 3 seconds while putting groceries in the fridge, transforming sporadic inventory tracking into a daily automatic habit.",
                callout_text
            )
        ]
    ]
    t_why_voice = Table(why_voice_box, colWidths=[487])
    t_why_voice.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), SECONDARY_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, colors.HexColor("#A7D7B9")),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 7),
        ("BOTTOMPADDING", (0,0), (-1,-1), 7),
        ("LEFTPADDING", (0,0), (-1,-1), 10),
        ("RIGHTPADDING", (0,0), (-1,-1), 10),
    ]))
    story.append(t_why_voice)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 4: THE ACTUAL WORKING VOICE-FIRST USER FLOW
    # =========================================================================
    story.append(Paragraph("The Working Voice-First User Flow", h1_style))
    story.append(Paragraph("From spoken grocery sentence to automated kitchen rescue—demonstrated in the working prototype.", subtitle_style))
    story.append(Spacer(1, 4))

    # Visual screenshots table: 2 columns
    flow_images = []
    if os.path.exists("docs/screenshots/smart-intake-modal.jpg") and os.path.exists("docs/screenshots/byte-ai-copilot.jpg"):
        img_intake = Image("docs/screenshots/smart-intake-modal.jpg", width=238, height=140)
        img_copilot = Image("docs/screenshots/byte-ai-copilot.jpg", width=238, height=140)
        flow_images = [
            [img_intake, img_copilot],
            [
                Paragraph("<b>Step 1 & 2: Multimodal Voice Intake</b><br/>User speaks: <i>'I bought 1L milk, 4 tomatoes and 6 eggs'</i>. AI extracts items with shelf-life estimates.", body_muted),
                Paragraph("<b>Step 4 & 5: Contextual Byte AI Copilot</b><br/>Tuned into active screen. Speaks English, Hinglish, and Telugu (<i>'నమస్కారం! అవును, నాకు తెలుగు వచ్చు'</i>).", body_muted),
            ]
        ]
        t_flow_imgs = Table(flow_images, colWidths=[240, 240])
        t_flow_imgs.setStyle(TableStyle([
            ("VALIGN", (0,0), (-1,-1), "TOP"),
            ("LEFTPADDING", (0,0), (-1,-1), 0),
            ("RIGHTPADDING", (0,0), (-1,-1), 0),
            ("TOPPADDING", (0,0), (-1,-1), 2),
            ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ]))
        story.append(t_flow_imgs)
        story.append(Spacer(1, 8))

    flow_steps = [
        [
            Paragraph("<b>Stage</b>", table_header),
            Paragraph("<b>User Action / Spoken Query</b>", table_header),
            Paragraph("<b>BiteKeep System Execution</b>", table_header),
        ],
        [
            Paragraph("<b>1. Voice Intake</b>", table_cell),
            Paragraph("<i>'I bought 1 litre milk, 4 tomatoes, and 200g paneer'</i>", table_cell),
            Paragraph("Web Speech captures audio. Gemini 3.1 Flash-Lite parses entities, normalizes units, tags storage location (Fridge), and sets default expiry estimates.", table_cell),
        ],
        [
            Paragraph("<b>2. Expiry Radar</b>", table_cell),
            Paragraph("User views Overview or asks: <i>'What is expiring soon?'</i>", table_cell),
            Paragraph("Color-coded freshness gauges display urgency (Critical: Bananas, Spinach). Highlights days remaining dynamically.", table_cell),
        ],
        [
            Paragraph("<b>3. Rescue Plan</b>", table_cell),
            Paragraph("User clicks 'Activate 3-Day Rescue Plan' or asks for meal plan.", table_cell),
            Paragraph("Algorithm pairs expiring paneer, spinach, and tomatoes into scheduled meals (Spinach Paneer Curry, Tomato Egg Rice).", table_cell),
        ],
        [
            Paragraph("<b>4. Cooking Mode</b>", table_cell),
            Paragraph("Cook starts recipe; asks: <i>'Substitute for cream?'</i>", table_cell),
            Paragraph("In-Cook copilot provides instant substitution advice. Audio narration reads steps aloud. Auto-deducts used ingredients upon completion.", table_cell),
        ],
        [
            Paragraph("<b>5. Kirana Restock</b>", table_cell),
            Paragraph("User prepares weekly shopping list.", table_cell),
            Paragraph("Safeguard detects pantry duplicates (<i>'Wait! You already have this in your fridge'</i>). Formats WhatsApp order in English, Hinglish, or Telugu.", table_cell),
        ],
    ]
    t_flow = Table(flow_steps, colWidths=[90, 195, 197])
    t_flow.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ]))
    story.append(t_flow)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 5: TECHNICAL ARCHITECTURE & TRUE DEPENDENCIES
    # =========================================================================
    story.append(Paragraph("Technical Architecture & Dependencies", h1_style))
    story.append(Paragraph("Accurate reflection of the code running in the GitHub repository.", subtitle_style))
    story.append(Spacer(1, 4))

    arch_cards = [
        [
            Paragraph("<b>1. Speech & Voice Layer</b>", bold_label),
            Paragraph("<b>2. AI Intelligence Engine</b>", bold_label),
        ],
        [
            Paragraph(
                "&bull; <b>Primary:</b> Web Speech Recognition API (runs on-device in browser, zero cloud latency, zero cost).<br/>"
                "&bull; <b>Secondary:</b> MediaRecorder audio capture with Base64 audio streaming to <code>/api/ai/transcribe</code>.<br/>"
                "&bull; <b>Speech Locales:</b> <code>en-IN</code> (English), <code>hi-IN</code> (Hinglish/Hindi), <code>te-IN</code> (Telugu).",
                body_style
            ),
            Paragraph(
                "&bull; <b>Model:</b> Google Gemini 3.1 Flash-Lite (via <code>@google/genai</code> SDK, <code>v1beta</code>).<br/>"
                "&bull; <b>Schema Enforcement:</b> Strict JSON Schema responses for entity extraction, query routing, and confirmation states.<br/>"
                "&bull; <b>Failover Models:</b> Configured fallbacks to <code>gemini-2.5-flash</code> with 12s timeout protection.",
                body_style
            ),
        ],
        [
            Paragraph("<b>3. Deterministic Offline Fallback</b>", bold_label),
            Paragraph("<b>4. Full-Stack Web Architecture</b>", bold_label),
        ],
        [
            Paragraph(
                "&bull; <b>Reliability:</b> If Gemini API is rate-limited (429) or internet drops, BiteKeep automatically switches to its local deterministic rule engine.<br/>"
                "&bull; <b>Regex & Catalogs:</b> Parses quantities, units, and 50+ common Indian groceries completely offline.<br/>"
                "&bull; <b>Telugu Fallback:</b> Pre-built responses for greetings, identity, and Telugu conversational queries.",
                body_style
            ),
            Paragraph(
                "&bull; <b>Frontend:</b> Next.js 16 (App Router), React 19, Tailwind CSS v4, Framer Motion.<br/>"
                "&bull; <b>Backend:</b> Node.js HTTP Server (`PORT=4000`), Prisma ORM, JSON database storage.<br/>"
                "&bull; <b>Persistence:</b> Hybrid local storage / backend database synchronizer.",
                body_style
            ),
        ],
    ]
    t_arch = Table(arch_cards, colWidths=[238, 239])
    t_arch.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 7),
        ("BOTTOMPADDING", (0,0), (-1,-1), 7),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_arch)
    story.append(Spacer(1, 14))

    dep_table_data = [
        [
            Paragraph("<b>Component</b>", table_header),
            Paragraph("<b>Technology / Service</b>", table_header),
            Paragraph("<b>Purpose in Prototype</b>", table_header),
            Paragraph("<b>Fallback / Resilience Strategy</b>", table_header),
        ],
        [
            Paragraph("<b>Speech Capture</b>", table_cell),
            Paragraph("Web Speech API", table_cell),
            Paragraph("Instant voice dictation without audio upload", table_cell),
            Paragraph("MediaRecorder audio upload &rarr; Gemini speech transcription", table_cell),
        ],
        [
            Paragraph("<b>AI Extraction</b>", table_cell),
            Paragraph("Gemini 3.1 Flash-Lite", table_cell),
            Paragraph("Structured JSON parsing & culinary advice", table_cell),
            Paragraph("Deterministic local regex catalog (zero cloud dependence)", table_cell),
        ],
        [
            Paragraph("<b>UI Framework</b>", table_cell),
            Paragraph("Next.js 16 + React 19", table_cell),
            Paragraph("Accessible dashboard, timers, and modals", table_cell),
            Paragraph("Responsive layout tested across mobile & desktop viewports", table_cell),
        ],
        [
            Paragraph("<b>State Store</b>", table_cell),
            Paragraph("Node.js + Prisma / LocalStorage", table_cell),
            Paragraph("Persists household groceries & rescue plans", table_cell),
            Paragraph("Self-contained JSON demo seed automatically initializes", table_cell),
        ],
    ]
    t_dep = Table(dep_table_data, colWidths=[90, 120, 137, 140])
    t_dep.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), PRIMARY_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ]))
    story.append(t_dep)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 6: REALISTIC LAUNCH PLAN & HONEST LIMITATIONS
    # =========================================================================
    story.append(Paragraph("Launch Plan, Limitations & Next Steps", h1_style))
    story.append(Paragraph("A grounded roadmap transitioning the working hackathon prototype into production.", subtitle_style))
    story.append(Spacer(1, 4))

    roadmap_data = [
        [
            Paragraph("<b>Phase</b>", table_header),
            Paragraph("<b>Timeline</b>", table_header),
            Paragraph("<b>Core Objectives & Deliverables</b>", table_header),
            Paragraph("<b>Success Metric</b>", table_header),
        ],
        [
            Paragraph("<b>Phase 1: Hackathon Prototype (Current)</b>", table_cell),
            Paragraph("Now (Round 2)", table_cell),
            Paragraph("End-to-end working voice intake in 3 languages, 3-day rescue meal planner, step-by-step cooking mode, duplicate-checking Kirana restock, 21-step integration tests.", table_cell),
            Paragraph("100% test suite pass, zero API secrets needed for offline review.", table_cell),
        ],
        [
            Paragraph("<b>Phase 2: Closed Beta</b>", table_cell),
            Paragraph("Weeks 1–6", table_cell),
            Paragraph("Deploy as Progressive Web App (PWA) with offline IndexedDB storage. Onboard 100 urban households in Hyderabad and Bengaluru for daily kitchen voice logging.", table_cell),
            Paragraph("Daily voice retention rate; average grocery savings verified by users.", table_cell),
        ],
        [
            Paragraph("<b>Phase 3: Public Rollout</b>", table_cell),
            Paragraph("Months 2–4", table_cell),
            Paragraph("Direct WhatsApp bot integration (voice notes sent directly to BiteKeep number without needing to open browser); Kirana merchant receipt confirmation loops.", table_cell),
            Paragraph("Active weekly households; reduction in domestic food spoilage.", table_cell),
        ],
    ]
    t_road = Table(roadmap_data, colWidths=[90, 75, 232, 90])
    t_road.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 5),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ]))
    story.append(t_road)
    story.append(Spacer(1, 14))

    story.append(Paragraph("Honest Technical Limitations & Mitigation Plan", h2_style))
    story.append(Spacer(1, 3))

    limits_cards = [
        [
            Paragraph("<b>Current Limitation</b>", bold_label),
            Paragraph("<b>Engineering Mitigation in Place / Planned</b>", bold_label),
        ],
        [
            Paragraph("<b>Acoustic Kitchen Noise:</b> Pressure cooker whistles, mixer-grinders, and exhaust fans degrade microphone signal-to-noise ratio.", body_style),
            Paragraph("Web Speech handles basic noise filtering; planned integration of on-device WebAssembly noise gate filter before audio ingestion.", body_style),
        ],
        [
            Paragraph("<b>Colloquial Regional Dialects:</b> Dialect mixing (e.g. Dakhni Hindi or Telangana Telugu variants) may contain unrecognized slang.", body_style),
            Paragraph("BiteKeep provides instant visual confirmation cards allowing users to tap and adjust quantities with one touch if transcription is slightly off.", body_style),
        ],
        [
            Paragraph("<b>Intermittent Kitchen Internet:</b> Wi-Fi dead zones in back pantry rooms or kitchens with thick concrete walls.", body_style),
            Paragraph("Deterministic local regex parser and sample database ensure core tracking, recipes, and shopping lists function even with zero connectivity.", body_style),
        ],
    ]
    t_limits = Table(limits_cards, colWidths=[238, 239])
    t_limits.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 8),
        ("RIGHTPADDING", (0,0), (-1,-1), 8),
    ]))
    story.append(t_limits)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 7: REAL-WORLD IMPACT & SUBMISSION SUMMARY
    # =========================================================================
    story.append(Paragraph("Impact & Hackathon Submission Summary", h1_style))
    story.append(Paragraph("Built with care for everyday Indian families. Verified with working code.", subtitle_style))
    story.append(Spacer(1, 4))

    # Screenshots row: My Kitchen + Rescue Hub
    if os.path.exists("docs/screenshots/my-kitchen-inventory.jpg") and os.path.exists("docs/screenshots/rescue-hub-radar.jpg"):
        img_kitchen = Image("docs/screenshots/my-kitchen-inventory.jpg", width=238, height=135)
        img_rescue = Image("docs/screenshots/rescue-hub-radar.jpg", width=238, height=135)
        t_shot_row = Table([
            [img_kitchen, img_rescue],
            [
                Paragraph("<b>My Kitchen Inventory:</b> Search, category filters, and live freshness life gauges.", body_muted),
                Paragraph("<b>Rescue Hub:</b> Active 3-Day Plan pairing expiring items into scheduled meals.", body_muted),
            ]
        ], colWidths=[240, 240])
        t_shot_row.setStyle(TableStyle([
            ("VALIGN", (0,0), (-1,-1), "TOP"),
            ("LEFTPADDING", (0,0), (-1,-1), 0),
            ("RIGHTPADDING", (0,0), (-1,-1), 0),
            ("TOPPADDING", (0,0), (-1,-1), 2),
            ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ]))
        story.append(t_shot_row)
        story.append(Spacer(1, 8))

    impact_summary = [
        [
            Paragraph("<b>Submission Criteria</b>", table_header),
            Paragraph("<b>BiteKeep Implementation & Verification</b>", table_header),
            Paragraph("<b>Status</b>", table_header),
        ],
        [
            Paragraph("<b>Voice-First Core Flow</b>", table_cell),
            Paragraph("Main user action (logging groceries and getting cooking rescue advice) is driven by natural speech with audio readouts.", table_cell),
            Paragraph("<b>VERIFIED</b> (Web Speech & Gemini)", table_cell),
        ],
        [
            Paragraph("<b>Real Indian Problem</b>", table_cell),
            Paragraph("Targets household perishable waste (spinach, milk, paneer), multilingual speech (English/Hinglish/Telugu), and local Kirana restock.", table_cell),
            Paragraph("<b>VERIFIED</b> (India-Tailored)", table_cell),
        ],
        [
            Paragraph("<b>Working Prototype</b>", table_cell),
            Paragraph("Full-stack Next.js 16 + Node.js application with live assistant, active rescue planner, step timers, and modal dialogs.", table_cell),
            Paragraph("<b>VERIFIED</b> (Runs on Port 3000)", table_cell),
        ],
        [
            Paragraph("<b>Automated Test Suite</b>", table_cell),
            Paragraph("21-step end-to-end integration test suite (<code>node tests/dist/tests/test-e2e-workflow.js</code>) verifies all user flows.", table_cell),
            Paragraph("<b>100% PASS (21/21)</b>", table_cell),
        ],
        [
            Paragraph("<b>Public GitHub Repository</b>", table_cell),
            Paragraph("Pushed to <b>https://github.com/ReZo-s4m/BiteKeep</b>. Clean README with screenshots; runs offline without secret API keys.", table_cell),
            Paragraph("<b>PUBLIC & READY</b>", table_cell),
        ],
    ]
    t_impact = Table(impact_summary, colWidths=[120, 277, 90])
    t_impact.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), SECONDARY_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 5),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ]))
    story.append(t_impact)
    story.append(Spacer(1, 10))

    closing_box = [
        [
            Paragraph(
                "<b>BiteKeep Conclusion:</b> We built BiteKeep because the best kitchen app is one you never have to type into. "
                "By anchoring grocery tracking in natural spoken language, we give everyday Indian households effortless control "
                "over their food, saving money every month and ensuring every ingredient is enjoyed before it spoils.",
                callout_text
            )
        ]
    ]
    t_closing = Table(closing_box, colWidths=[487])
    t_closing.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, PRIMARY),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 8),
        ("BOTTOMPADDING", (0,0), (-1,-1), 8),
        ("LEFTPADDING", (0,0), (-1,-1), 10),
        ("RIGHTPADDING", (0,0), (-1,-1), 10),
    ]))
    story.append(t_closing)

    # Build document with NumberedCanvas
    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Generated {filename} successfully.")

if __name__ == "__main__":
    build_pitch_deck()
