// SPDX-License-Identifier: Apache-2.0
use super::{
    Assessment, COUNT,
    catalog::{ICONS, LAYERS, LEVELS, TITLES},
};
use std::fmt::Write;

const COLORS: [&str; 4] = [
    "var(--blue)",
    "var(--context)",
    "var(--runtime)",
    "var(--governance)",
];

fn point(radius: u32, angle: f64) -> String {
    let (sin, cos) = angle.to_radians().sin_cos();
    let r = radius as f64;
    format!("{:.4} {:.4}", 330. + r * sin, 330. - r * cos)
}

fn band(html: &mut String, inner: u32, outer: u32, start: f64, end: f64, fill: &str) {
    write!(html, "<path fill='{fill}' d='M {} A {outer} {outer} 0 0 1 {} L {} A {inner} {inner} 0 0 0 {} Z'/>",
           point(outer,start),point(outer,end),point(inner,end),point(inner,start)).unwrap();
}

fn label(html: &mut String, radius: u32, angle: f64, text: &str, color: &str) {
    let rotation = if angle > 90. && angle < 270. {
        angle - 180.
    } else {
        angle
    };
    write!(html,"<text transform='translate({}) rotate({rotation})' fill='{color}' dy='.35em'>{text}</text>",point(radius,angle)).unwrap();
}

// The only external inputs are bounded integers. Text comes from the fixed catalog.
pub fn render(a: &Assessment, selected: usize) -> String {
    let score = a.score();
    let mut html = String::with_capacity(32768);
    write!(
        html,
        include_str!("overview.html"),
        score = score,
        readiness = a.readiness()
    )
    .unwrap();
    let mut bars = String::from("<footer>");
    let mut angle = 0.;
    for (d, color) in COLORS.iter().enumerate() {
        let start = angle;
        let title = TITLES[d];
        let mut first = None;
        write!(html,"<defs><linearGradient id='lit{d}' x2='1' y2='1'><stop stop-color='{color}'/><stop offset='1' stop-color='{color}' stop-opacity='.82'/></linearGradient></defs><g style='--tone:{color}'>").unwrap();
        let gradient = format!("url(#lit{d})");
        for (i, item) in LAYERS
            .iter()
            .enumerate()
            .filter(|(_, layer)| layer.domain == d)
        {
            first.get_or_insert(i);
            let active = i == selected;
            let level = a.0[i] as usize;
            let name = item.name;
            let end = angle + 31.;
            write!(html,"<g class='sector' data-color='{color}' data-name='{}' role='button' tabindex='0' data-layer='{i}' aria-pressed='{active}' aria-label='{name}, {level} of 4'><title>{name} · {}</title>",item.short,LEVELS[level]).unwrap();
            band(&mut html, 117, 264, angle, end, "var(--surface)");
            for k in 0..4 {
                let r = 120 + k as u32 * 24;
                let fill = if k < level {
                    gradient.as_str()
                } else {
                    "var(--tint)"
                };
                write!(
                    html,
                    "<g class='ring' data-step='{k}' data-radius='{}' data-angle='{}'>",
                    r + 10,
                    angle + 15.5
                )
                .unwrap();
                band(&mut html, r, r + 21, angle + 0.55, end - 0.55, fill);
                html.push_str("</g>");
            }
            band(
                &mut html,
                217,
                262,
                angle + 0.5,
                end - 0.5,
                if active { "var(--tone)" } else { "var(--card)" },
            );
            label(
                &mut html,
                240,
                angle + 15.5,
                item.short,
                if active {
                    "var(--contrast)"
                } else {
                    "var(--text)"
                },
            );
            html.push_str("</g>");
            angle = end + 1.;
        }
        let first = first.expect("domain has a layer");
        let avg = a.domain_score(d).unwrap();
        write!(html, "<g class='domain' data-layer='{first}'>").unwrap();
        band(&mut html, 269, 308, start, angle - 1., color);
        band(&mut html, 306, 310, start, angle - 1., color);
        label(&mut html, 287, (start + angle - 1.) / 2., title, color);
        html.push_str("</g></g>");
        write!(bars,"<button data-layer='{first}' style='--tone:{color}' aria-label='Select {title}'><svg viewBox='0 0 24 24'><path d='{}'/></svg>{title}<div><b>{avg:.2}</b> / 4</div><div class='track'><div style='width:{}%'></div></div></button>",ICONS[d],(avg*25.).round()).unwrap();
        angle += 2.;
    }
    write!(html,"<text x='330' y='294' fill='var(--secondary)'>AVG SCORE</text><text class='score' x='330' y='352' fill='var(--text)'>{score:.2}</text><text x='330' y='380' fill='var(--blue)'>OUT OF 4</text></svg></div></div>").unwrap();
    let layer = &LAYERS[selected];
    let current = a.0[selected] as usize;
    write!(html,"<aside><nav><small>Layer {:02} / {COUNT}</small><button data-layer='{}' aria-label='Previous layer'>‹</button><button data-layer='{}' aria-label='Next layer'>›</button></nav><h3>{}</h3><div class='category'>{}</div>",
        selected+1,(selected+COUNT-1)%COUNT,(selected+1)%COUNT,layer.name,TITLES[layer.domain]).unwrap();
    write!(html, include_str!("checklist.html"), current = current).unwrap();
    for (k, name) in LEVELS.iter().enumerate() {
        write!(html,"<button class='choice' data-level='{k}' aria-pressed='{}'><span>{k}</span><div><strong>{name}</strong>{}</div><i></i></button>", k==current,layer.guidance[k]).unwrap();
    }
    write!(html, "</div></aside></main>{bars}</footer>").unwrap();
    html
}
