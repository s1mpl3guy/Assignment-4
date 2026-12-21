# Asset Gaineshev, 2025502186
# Converts README.md (the field guide) into guide.tex, so the LaTeX version has the same content.
# Usage: python latex/md2tex.py README.md latex/guide.tex     then: xelatex guide.tex (twice)
# It only understands the Markdown I actually use in README.md: headings, paragraphs, lists,
# fenced code, pipe tables, `code`, ``code``, **bold**, bare URLs and horizontal rules.
import re
import sys

PREAMBLE = r"""% Asset Gaineshev, 2025502186
% Generated from README.md by latex/md2tex.py. Compile with XeLaTeX (twice).
\documentclass[11pt,a4paper]{article}
\usepackage{fontspec}
\setmainfont{Cambria}
\setsansfont{Calibri}
\setmonofont{Consolas}[Scale=0.92]
\usepackage[margin=2.3cm]{geometry}
\usepackage{xcolor}
\usepackage{listings}
\usepackage{longtable}
\usepackage{booktabs}
\usepackage{array}
\usepackage{enumitem}
\usepackage{fancyhdr}
\usepackage{titlesec}
\usepackage[hidelinks]{hyperref}
\hypersetup{colorlinks=true,linkcolor=accent,urlcolor=accent,pdftitle={Destructuring Field Guide},pdfauthor={Asset Gaineshev}}

\definecolor{accent}{HTML}{1F5FA8}
\definecolor{codebg}{HTML}{F5F7FA}
\definecolor{outbg}{HTML}{FFFBEA}
\definecolor{comment}{HTML}{6A737D}
\definecolor{keyword}{HTML}{8F1D8F}
\definecolor{string}{HTML}{0B6B3A}

\titleformat{\section}{\sffamily\Large\bfseries\color{accent}}{\thesection}{0.6em}{}
\titleformat{\subsection}{\sffamily\large\bfseries}{\thesubsection}{0.6em}{}
\titleformat{\subsubsection}{\sffamily\normalsize\bfseries}{\thesubsubsection}{0.6em}{}

\pagestyle{fancy}
\fancyhf{}
\fancyhead[L]{\small\sffamily Destructuring Field Guide}
\fancyhead[R]{\small\sffamily Asset Gaineshev, 2025502186}
\fancyfoot[C]{\small\thepage}
\setlength{\headheight}{14pt}

\setlength{\parindent}{0pt}
\setlength{\parskip}{0.55em}
\setlist{itemsep=0.2em,topsep=0.3em}
\emergencystretch=3em

\lstdefinelanguage{JS}{
  keywords={const,let,var,function,return,if,else,for,of,in,new,class,try,catch,finally,throw,
    typeof,import,from,export,default,type,as,await,async,yield,while,true,false,null,undefined,
    extends,infer,readonly,keyof,void,delete,this,switch,case},
  sensitive=true,
  comment=[l]{//},
  morecomment=[s]{/*}{*/},
  morestring=[b]',
  morestring=[b]",
  morestring=[b]`,
}
\lstdefinestyle{code}{
  language=JS,
  basicstyle=\ttfamily\small,
  keywordstyle=\color{keyword}\bfseries,
  commentstyle=\color{comment}\itshape,
  stringstyle=\color{string},
  backgroundcolor=\color{codebg},
  frame=leftline,framerule=2pt,rulecolor=\color{accent},
  xleftmargin=6pt,framexleftmargin=6pt,
  breaklines=true,breakatwhitespace=false,
  postbreak=\mbox{\textcolor{comment}{$\hookrightarrow$}\space},
  columns=fullflexible,keepspaces=true,
  showstringspaces=false,
  aboveskip=0.6em,belowskip=0.6em,
  extendedchars=true,
}
\lstdefinestyle{output}{
  basicstyle=\ttfamily\small,
  backgroundcolor=\color{outbg},
  frame=leftline,framerule=2pt,rulecolor=\color{orange!70!black},
  xleftmargin=6pt,framexleftmargin=6pt,
  breaklines=true,
  postbreak=\mbox{\textcolor{comment}{$\hookrightarrow$}\space},
  columns=fullflexible,keepspaces=true,
  aboveskip=0.6em,belowskip=0.6em,
  extendedchars=true,
}
% Inline code: spaces may stretch a little so lines with long code still justify.
\newcommand{\code}[1]{{\ttfamily\fontdimen3\font=0.12em\fontdimen4\font=0.04em #1}}

\begin{document}
\begin{titlepage}
  \centering
  \vspace*{3cm}
  {\sffamily\small MIS 233 Web Based Application Programming, Fall 2026\par}
  \vspace{1.2cm}
  {\sffamily\Huge\bfseries\color{accent} Destructuring Field Guide\par}
  \vspace{0.5cm}
  {\large JavaScript, TypeScript, and how React components take apart props and children\par}
  \vspace{2cm}
  {\Large Asset Gaineshev\par}
  \vspace{0.2cm}
  {\large Student number 2025502186\par}
  \vfill
  {\small Assignment 4. Bonuses claimed: 1 (LaTeX), 2 (Depth), 3 (Real code), 4 (Git repository).\par}
\end{titlepage}
\tableofcontents
\newpage
"""

END = "\n\\end{document}\n"

# Characters no font in the document has. They only appear in the Bonus 2 emoji experiment.
EMOJI = {"\U0001F44D": "<thumbs-up>", "\U0001F3FD": "<skin-tone>"}


def no_emoji(s):
    for k, v in EMOJI.items():
        s = s.replace(k, v)
    return s


TEX_SPECIAL = {
    "\\": r"\textbackslash{}", "{": r"\{", "}": r"\}", "$": r"\$", "&": r"\&",
    "#": r"\#", "^": r"\^{}", "_": r"\_", "%": r"\%", "~": r"\textasciitilde{}",
}


def esc(s):
    return "".join(TEX_SPECIAL.get(c, c) for c in no_emoji(s))


def esc_code(s):
    # Inline code: escape, keep straight quotes, and allow line breaks after punctuation
    # so long code in table cells and paragraphs does not run into the margin.
    out = []
    for c in no_emoji(s):
        if c in TEX_SPECIAL:
            out.append(TEX_SPECIAL[c])
        elif c == "'":
            out.append(r"\textquotesingle{}")
        elif c == "`":
            out.append(r"\textasciigrave{}")
        elif c == "-":
            out.append(r"-{}")
        elif c == " ":
            out.append(r"\ ")
        else:
            out.append(c)
        if c in ",.(/|=:;[{>_)]}" or c == " ":
            out.append(r"\allowbreak{}")
    return "".join(out)


def plain(s):
    # For PDF bookmarks: no markup.
    return re.sub(r"[`*]", "", s)


def inline(s):
    # Split into code spans first (``x`` before `x`), then handle **bold** and URLs in the rest.
    parts = re.split(r"(``.+?``|`[^`]+`)", s)
    out = []
    for part in parts:
        if part.startswith("``") and part.endswith("``") and len(part) > 4:
            out.append(r"\code{" + esc_code(part[2:-2].strip()) + "}")
        elif part.startswith("`") and part.endswith("`") and len(part) > 1:
            out.append(r"\code{" + esc_code(part[1:-1]) + "}")
        else:
            text = part
            urls = []

            def keep_url(m):
                urls.append(m.group(0))
                return f"\x00{len(urls) - 1}\x00"

            text = re.sub(r"https?://[^\s)]+", keep_url, text)
            text = re.sub(r'"([^"]+)"', "\u201c\\1\u201d", text)  # curly quotes in prose
            text = esc(text)
            # Bold may contain code spans (**1. `App.tsx`, line 70**), so the two ** can be in
            # different parts. Mark them here and pair them up after joining.
            text = text.replace("**", "\x01")
            text = re.sub(r"(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])", r"\\emph{\1}", text)
            text = re.sub(r"\x00(\d+)\x00", lambda m: r"\url{" + urls[int(m.group(1))] + "}", text)
            out.append(text)
    joined = "".join(out)
    pieces = joined.split("\x01")
    result = pieces[0]
    for n, piece in enumerate(pieces[1:]):
        result += (r"\textbf{" if n % 2 == 0 else "}") + piece
    return result


def heading(level, text):
    cmd = {2: "section", 3: "subsection", 4: "subsubsection"}[level]
    return f"\\{cmd}{{\\texorpdfstring{{{inline(text)}}}{{{esc(plain(text))}}}}}\n"


def split_row(line):
    line = line.strip().strip("|")
    cells = re.split(r"(?<!\\)\|", line)
    return [c.strip().replace("\\|", "|") for c in cells]


def table(rows):
    header, body = rows[0], rows[2:]
    n = len(header)
    widths = {2: [0.37, 0.63], 3: [0.31, 0.36, 0.33], 4: [0.14, 0.21, 0.28, 0.37]}.get(n, [1 / n] * n)
    # Each column boundary adds 2\tabcolsep (12pt); take that out so the table is exactly \linewidth.
    pad = 12 * (n - 1) / n
    spec = "".join(
        f">{{\\raggedright\\arraybackslash}}p{{\\dimexpr {w:.3f}\\linewidth-{pad:.1f}pt\\relax}}" for w in widths
    )
    lines = [r"{\small", f"\\begin{{longtable}}{{@{{}}{spec}@{{}}}}", r"\toprule"]
    lines.append(" & ".join(r"\textbf{" + inline(c) + "}" for c in header) + r" \\")
    lines += [r"\midrule", r"\endhead"]
    for r in body:
        r = (r + [""] * n)[:n]
        lines.append(" & ".join(inline(c) for c in r) + r" \\")
    lines += [r"\bottomrule", r"\end{longtable}", "}"]
    return "\n".join(lines) + "\n"


def code_block(lang, body):
    style = "code" if lang in ("js", "jsx", "ts", "tsx") else "output"
    body = no_emoji(body)
    # A plain block that only holds shell commands is still "code".
    if lang == "" and re.match(r"\s*(npm|python|cd|xelatex)\b", body):
        style = "code"
    block = f"\\begin{{lstlisting}}[style={style}]\n{body}\n\\end{{lstlisting}}\n"
    # Short blocks are kept on one page; long ones may break across pages.
    if body.count("\n") < 15:
        block = "\\par\\noindent\\begin{minipage}{\\linewidth}\n" + block + "\\end{minipage}\\par\n"
    return block


def convert(md):
    lines = md.replace("\r\n", "\n").split("\n")
    out = []
    i = 0
    para = []

    def flush():
        if para:
            out.append(inline(" ".join(para)) + "\n")
            para.clear()

    # Skip the title, name lines and the "Bonuses claimed" line: they are on the title page.
    while i < len(lines) and not lines[i].startswith("## "):
        i += 1

    list_stack = []  # 'itemize' / 'enumerate'

    def close_lists():
        while list_stack:
            out.append(f"\\end{{{list_stack.pop()}}}\n")

    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            flush()
            close_lists()
            lang = line[3:].strip()
            j = i + 1
            while not lines[j].startswith("```"):
                j += 1
            out.append(code_block(lang, "\n".join(lines[i + 1:j])))
            i = j + 1
            continue
        m = re.match(r"^(#{2,4}) (.*)", line)
        if m:
            flush()
            close_lists()
            out.append(heading(len(m.group(1)), m.group(2)))
            i += 1
            continue
        if line.strip() == "---":
            flush()
            close_lists()
            i += 1
            continue
        if line.startswith("|"):
            flush()
            close_lists()
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append(split_row(lines[i]))
                i += 1
            out.append(table(rows))
            continue
        m = re.match(r"^(\s*)(- |\d+\. )(.*)", line)
        if m:
            flush()
            kind = "itemize" if m.group(2) == "- " else "enumerate"
            if not list_stack:
                list_stack.append(kind)
                out.append(f"\\begin{{{kind}}}\n")
            # Collect continuation lines of this item (indented, not a new item).
            item = [m.group(3)]
            i += 1
            while i < len(lines) and lines[i].startswith("  ") and not re.match(r"^\s*(- |\d+\. )", lines[i]):
                item.append(lines[i].strip())
                i += 1
            out.append(r"\item " + inline(" ".join(item)) + "\n")
            continue
        if line.strip() == "":
            flush()
            # A list ends at a blank line unless the next non-blank line is another item.
            k = i + 1
            while k < len(lines) and lines[k].strip() == "":
                k += 1
            if list_stack and not (k < len(lines) and re.match(r"^(- |\d+\. )", lines[k])):
                close_lists()
            out.append("\n")
            i += 1
            continue
        para.append(line.strip())
        i += 1
    flush()
    close_lists()
    return PREAMBLE + "".join(out) + END


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    md = open(src, encoding="utf-8").read()
    open(dst, "w", encoding="utf-8", newline="\n").write(convert(md))
    print(f"wrote {dst}")
