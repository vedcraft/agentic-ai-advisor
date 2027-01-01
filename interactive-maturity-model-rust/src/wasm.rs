// SPDX-License-Identifier: Apache-2.0
use super::{Assessment, COUNT, checklist};
use std::cell::{Cell, RefCell};

// One instance per mounted view. JS only writes the input between synchronous calls.
// Validate addresses instead of constructing slices from caller-provided pointers.
thread_local! {
    static INPUT: Cell<[u8; COUNT]> = const { Cell::new([0; COUNT]) };
    static OUTPUT: RefCell<[u8; 131072]> = const { RefCell::new([0; 131072]) };
}

#[unsafe(no_mangle)]
pub extern "C" fn imm_input() -> usize {
    INPUT.with(|cell| cell.as_ptr() as usize)
}

#[unsafe(no_mangle)]
pub extern "C" fn imm_output() -> usize {
    OUTPUT.with(|cell| cell.as_ptr() as usize)
}

fn read(ptr: usize, len: usize) -> Option<Assessment> {
    if ptr != imm_input() || len != COUNT {
        return None;
    }
    Assessment::new(INPUT.get())
}

#[unsafe(no_mangle)]
pub extern "C" fn imm_render(
    ptr: usize,
    len: usize,
    selected: usize,
    out: usize,
    capacity: usize,
) -> usize {
    if out != imm_output() {
        return 0;
    }
    let Some(html) = read(ptr, len).and_then(|a| a.render(selected)) else {
        return 0;
    };
    OUTPUT.with_borrow_mut(|buf| {
        if html.len() > capacity.min(buf.len()) {
            return 0;
        }
        buf[..html.len()].copy_from_slice(html.as_bytes());
        html.len()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn imm_score_milli(ptr: usize, len: usize) -> u32 {
    read(ptr, len).map_or(0, |a| (a.score() * 1000.) as u32)
}

#[unsafe(no_mangle)]
pub extern "C" fn imm_readiness(ptr: usize, len: usize) -> u32 {
    read(ptr, len).map_or(0, |a| a.readiness())
}

#[unsafe(no_mangle)]
pub extern "C" fn imm_domain_score_milli(ptr: usize, len: usize, domain: usize) -> u32 {
    read(ptr, len)
        .and_then(|a| a.domain_score(domain))
        .map_or(0, |n| (n * 1000.) as u32)
}

#[unsafe(no_mangle)]
pub extern "C" fn imm_rating(ptr: usize, len: usize, index: usize) -> u32 {
    read(ptr, len)
        .and_then(|a| a.0.get(index).copied())
        .map_or(0, u32::from)
}

// Input bytes 0..8 hold four (yes,total) pairs. Return the level in byte 8.
#[unsafe(no_mangle)]
pub extern "C" fn imm_checklist() -> f64 {
    let mut bytes = INPUT.get();
    let groups = std::array::from_fn(|k| (bytes[2 * k], bytes[2 * k + 1]));
    let Some((score, level)) = checklist(groups) else {
        return f64::NAN;
    };
    bytes[8] = level;
    INPUT.set(bytes);
    score
}
