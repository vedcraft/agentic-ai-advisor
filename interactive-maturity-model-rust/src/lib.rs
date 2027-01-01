// SPDX-License-Identifier: Apache-2.0
mod catalog;
mod view;
#[cfg(target_arch = "wasm32")]
mod wasm;

use catalog::LAYERS;
pub const COUNT: usize = LAYERS.len();

pub struct Assessment([u8; COUNT]);

impl Assessment {
    pub fn new(ratings: [u8; COUNT]) -> Option<Self> {
        ratings.iter().all(|&n| n <= 4).then_some(Self(ratings))
    }

    pub fn score(&self) -> f64 {
        self.0.iter().map(|&r| f64::from(r)).sum::<f64>() / COUNT as f64
    }

    pub fn readiness(&self) -> u32 {
        (self.score() * 25.).round() as u32
    }

    pub fn domain_score(&self, domain: usize) -> Option<f64> {
        let mut sum = 0u32;
        let mut count = 0u32;
        for (layer, rating) in LAYERS.iter().zip(self.0) {
            if layer.domain == domain {
                sum += u32::from(rating);
                count += 1;
            }
        }
        (count > 0).then(|| f64::from(sum) / f64::from(count))
    }

    pub fn render(&self, selected: usize) -> Option<String> {
        (selected < COUNT).then(|| view::render(self, selected))
    }
}

// Each group is worth one point. Keep the same rounding as the workspace scorer.
pub fn checklist(groups: [(u8, u8); 4]) -> Option<(f64, u8)> {
    let mut points = 0.;
    for (yes, total) in groups {
        if total == 0 || yes > total {
            return None;
        }
        points += f64::from(yes) / f64::from(total);
    }
    let score = (points * 1e10).round() / 1e10;
    let level = if score == 4. {
        4
    } else {
        (score.round() as u8).min(3)
    };
    Some((score, level))
}
