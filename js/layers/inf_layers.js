"use strict";

const LAYERS_AVAIL = 8
const LAYER_NAMES = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "iota", "kappa", "lambda", "mu", "nu", "xi", "omicron", "pi", "rho", "sigma", "tau", "upsilon", "phi", "chi", "psi", "omega"]

/*
derivation

think of each layer as a cost for a buyable
the amount of L_n you need to get 1 L_n+1
then get the target for it... somehow

NOTE: THIS IS USING A LOG SCALE OF ALL RESOURCE AND REQ AMOUNTS!
Req: 1e20 -> 20
Req_scale: 1.1
Root: 4
Root_scale: 1.1

a = req
b = req_scale
c = root
d = root_scale

L2 = (L1 - (a * b^0)) / (c * d^0)
L3 = (L2 - (a * b^1)) / (c * d^1)
L4 = (L3 - (a * b^2)) / (c * d^2)
L5 = (L3 - (a * b^3)) / (c * d^3)
...

assuming all ahead currencies need at least **1** of them


L2 = L1 / (c * d^0) - (a * b^0) / (c * d^0)
L3 = L2 / (c * d^1) - (a * b^1) / (c * d^1)
L4 = L3 / (c * d^2) - (a * b^2) / (c * d^2)
L5 = L4 / (c * d^3) - (a * b^3) / (c * d^3)
...

L2(c * d^0) = L1 - (a * b^0)
L3(c * d^1) = L2 - (a * b^1)
L4(c * d^2) = L3 - (a * b^2)
L5(c * d^3) = L4 - (a * b^3)
...

L2(c * d^0) + (a * b^0) = L1
L3(c * d^1) + (a * b^1) = L2
L4(c * d^2) + (a * b^2) = L3
L5(c * d^3) + (a * b^3) = L4
...

L1 = L2(c * d^0) + (a * b^0)
L2 = L3(c * d^1) + (a * b^1)
L3 = L4(c * d^2) + (a * b^2)
L4 = L5(c * d^3) + (a * b^3)
...

L1 = (L3(c * d^1) + (a * b^1))(c * d^0) + (a * b^0)
L3 = L4(c * d^2) + (a * b^2)
L4 = L5(c * d^3) + (a * b^3)
...

L1 = L3(c * d^1)(c * d^0) + (a * b^1)(c * d^0) + (a * b^0)
L3 = L4(c * d^2) + (a * b^2)
L4 = L5(c * d^3) + (a * b^3)
...

L1 = (L4(c * d^2) + (a * b^2))(c * d^1)(c * d^0) + (a * b^1)(c * d^0) + (a * b^0)
L4 = L5(c * d^3) + (a * b^3)
...

L1 = L4(c * d^2)(c * d^1)(c * d^0) + (a * b^2)(c * d^1)(c * d^0) + (a * b^1)(c * d^0) + (a * b^0)
L4 = L5(c * d^3) + (a * b^3)
...

L1 = (L5(c * d^3) + (a * b^3))(c * d^2)(c * d^1)(c * d^0) + (a * b^2)(c * d^1)(c * d^0) + (a * b^1)(c * d^0) + (a * b^0)
...

L1 = L5(c * d^3)(c * d^2)(c * d^1)(c * d^0) + (a * b^3)(c * d^2)(c * d^1)(c * d^0) + (a * b^2)(c * d^1)(c * d^0) + (a * b^1)(c * d^0) + (a * b^0)
...

L1 = L5(c * d^3)(c * d^2)(c * d^1)(c * d^0) 
    + (a * b^3)(c * d^2)(c * d^1)(c * d^0) 
    + (a * b^2)(c * d^1)(c * d^0) 
    + (a * b^1)(c * d^0) 
    + (a * b^0)
...

looks like a pattern

L1 = Ln             * product (k = 0 -> n-2) { c * d^k }
    + (a * b^(n-2)) * product (k = 0 -> n-3) { c * d^k }
    + (a * b^(n-3)) * product (k = 0 -> n-4) { c * d^k }
    + (a * b^(n-4)) * product (k = 0 -> n-5) { c * d^k }
    ...
    + (a * b^0)     * product (k = 0 -> -1) { c * d^k }
...

for any integer W
solution = product (k = 0 -> W) { c * d^k }
ln(solution) = sum (k = 0 -> W) { ln(c) + k ln(d) }
ln(solution) = (W+1) ln(c) + ln(d) * sum (k = 0 -> W) { k }
ln(solution) = (W+1) ln(c) + ln(d) * (W(W+1))/2
solution = c^(W+1) * d^(W(W+1)/2)

L1 = Ln             * c^(n-2+1) * d^((n-2)(n-2+1)/2)
    + (a * b^(n-2)) * c^(n-3+1) * d^((n-3)(n-3+1)/2)
    + (a * b^(n-3)) * c^(n-4+1) * d^((n-4)(n-4+1)/2)
    + (a * b^(n-4)) * c^(n-5+1) * d^((n-5)(n-5+1)/2)
    ...
    + (a * b^0)     * c^(-1+1)  * d^((-1)(-1+1)/2)
...

L1 = Ln             * c^(n-1) * d^((n-2)(n-1)/2)
    + (a * b^(n-2)) * c^(n-2) * d^((n-3)(n-2)/2)
    + (a * b^(n-3)) * c^(n-3) * d^((n-4)(n-3)/2)
    + (a * b^(n-4)) * c^(n-4) * d^((n-5)(n-4)/2)
    ...
    + (a * b^0)     * c^(0)   * d^((-1)(0)/2)
...

L1 = Ln             * c^(n-1) * d^((n-2)(n-1)/2)
    + (a * b^(n-2)) * c^(n-2) * d^((n-3)(n-2)/2)
    + (a * b^(n-3)) * c^(n-3) * d^((n-4)(n-3)/2)
    + (a * b^(n-4)) * c^(n-4) * d^((n-5)(n-4)/2)
    ...
    + (a * b^0)     * c^(0)   * d^((-1)(0)/2)
...


L1 = Ln * c^(n-1) * d^((n-2)(n-1)/2) + sum (k = 2 -> n) { (a * b^(n-k)) * c^(n-k) * d^((n-k-1)(n-k)/2) }
...


primary inverse for the first addition:
assuming you only need 1 of the resource
// this is wrong, you actuallly need 0 of the resource because this is in log form and 1 turns into 0
// but this results in 0 for all numbers because you can't get rid of the 0
L1 = 1 * c^(n-1) * d^((n-2)(n-1)/2)
L1 = c^(n-1) * d^((n-2)(n-1)/2)
ln(L1) = (n-1) ln(c) + ((n-2)(n-1)/2) ln(d)
ln(L1) = 1/2 (n^2 - 3n + 2) ln(d) + ln(c) n - ln(c)
ln(L1) = 1/2 ln(d) n^2 - 3/2 ln(d) n + ln(d) + ln(c) n - ln(c)
ln(L1) = (1/2 ln(d)) n^2 + (ln(c) - 3/2 ln(d)) n + (ln(d) - ln(c))
now you solve for the quadratic
a = 1/2 ln(d)
b = ln(c) - 3/2 ln(d)
c = ln(d) - ln(c)
ln(L1) = an^2 + bn + c

c = ln(d) - ln(c) - ln(L1)
0 = an^2 + bn + c

(-b +- sqrt(b^2 - 4ac)) / 2a

i tried doing one for the first addition, but it ended up being that i had to somehow simplify ln(1 + a bunch of non-log-form stuff) into log-form, which is impossible afaik
the best thing i could do is an approximation but i wasn't able to make an approximation
*/

// ai-given potential approximation solution here
// Claude (Sonnet 5.5)
/* prompt ->
Given a formula:
y = sum (k = 2 -> x) { a * b^(x-k) * c^(x-k) * d^((x-k-1)(x-k)/2) }

How can I make a good approximation for this formula, solving for x?

I've attempted Newton's method and Halley's method, but they both converge too slowly despite a good initial guess.
*/
/*
result:

n = x - k
N = x - 2
r = b * c

y = a * sum (n = 0 -> N) { r^n * d^(n(n-1)/2) }

The ratio of consecutive terms is t₍ₙ₊₁₎ / tₙ = r·dⁿ.

3. Case d > 1: closed form plus correction
---> human comment: this should ALWAYS be the case, if d <= 1 then that means there's a catastrophic bug somewhere because this will inflate everything to high hell and beyond

The last term dominates, so factor it out:

y = a · rᴺ · d^(N(N−1)/2) · S(N), with S(N) = 1 + 1/(r·d^(N−1)) + 1/(r²·d^(2N−3)) + …

S converges very fast and S → 1 as N grows. Take logs, with L = ln(y/a), p = ln r, q = ln d:

(q/2)·N² + (p − q/2)·N − (L − ln S) = 0

Start with S = 1, solve the quadratic, then iterate:

N = [ −(p − q/2) + √((p − q/2)² + 2q·(L − ln S(N))) ] / q

Finally, x = N + 2.

The update is a contraction because S depends on N only weakly. It usually converges in 1–3 iterations to machine precision, with no derivatives needed.

Worked check with a = 1, b·c = 2, d = 2, x = 7 (so N = 5, y = 33867):

With S = 1, the quadratic gives N ≈ 5.008.
One correction (ln S ≈ 0.0325) gives N = 5.000.






----> after a few more prompts trying to comb together javascript code, i get this:
function solveX(y, a, b, c, d, iters = 4) {
  const r = b * c;
  const L = Math.log(y / a);
  const p = Math.log(r);
  const q = Math.log(d);            // assumes d > 1
  const B = p - q / 2;
  let lnS = 0;
  let N = 0;

  for (let i = 0; i < iters; i++) {
    const disc = B * B + 2 * q * (L - lnS);
    if (disc < 0) return NaN;       // no real solution for this y
    N = (-B + Math.sqrt(disc)) / q;

    // S(N): earlier terms relative to the last one, back to n = 0
    let S = 1, t = 1;
    for (let j = 1; j <= N; j++) {  // stop at the first term of the sum
      t /= r * Math.pow(d, N - j);  // ratio t_{N-j} / t_{N-j+1}
      if (t < 1e-17) break;         // remaining terms are negligible
      S += t;
    }
    lnS = Math.log(S);
  }
  return N + 2;
}

console.log(solveX(108, 20, 1.1, 4, 1.1)); --> ~3

which i can convert into b_e.js

it's apparently very robust, it doesn't seem to break even for very high values of OoMs of Alpha
*/

function ai_assisted_layer_inverse_from_alpha(oom_alpha, req, req_scale, root, root_scale, iters = 4) {
    const r = Decimal.mul(root, req_scale);
    const L = Decimal.div(oom_alpha, Decimal.log10(req)).ln();
    const p = r.ln();
    const q = Decimal.ln(root_scale);            // assumes d > 1
    const B = p.sub(q.div(2));
    let lnS = D(0);
    let N = D(0);

    for (let i = 0; i < iters; i++) {
        const disc = B.pow(2).add(L.sub(lnS).mul(q).mul(2))
        if (disc.lt(0)) {
            throw new Error(`layer_inv_from_alpha there is no real solution for this oom_alpha! (${oom_alpha}) Returned NaN!`)
        }      
        N = disc.sqrt().sub(B).div(q)

        // S(N): earlier terms relative to the last one, back to n = 0
        let S = D(1), t = D(1);
        for (let j = 1; j <= N; j++) {  // stop at the first term of the sum
            t = t.div(r.mul(Decimal.pow(root_scale, N.sub(j)))) // ratio t_{N-j} / t_{N-j+1}
            if (t.lt(1e-17)) break;         // remaining terms are negligible
            S = S.add(t)
        }
        lnS = S.ln()
    }
    return N.add(2)
}

function full_reset_inf_layers() {
    player.i.best = D(0)
    player.i.total = D(0)
    player.i.highest_layer = D(0),
    // store the first and then the last 7 layers
    player.i.resources = [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
    player.i.prev_upg_count = [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
    player.i.upgrade_count = [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
    player.i.upg_disp = [[], [], [], [], [], [], [], []],
    player.i.upg_disp_cooldowns = [0, 0, 0, 0, 0, 0, 0, 0],
    player.i.stun = 20

    for (let i = 0; i < LAYERS_AVAIL; i++) {
        player.i.buyables[11 + (i * 10)] = D(0)
        player.i.buyables[12 + (i * 10)] = D(0)
        player.i.buyables[13 + (i * 10)] = D(0)
    }
}

function get_layer_num_from_index(index) {
    return index === 0 
        ? D(0) 
        : player.i.highest_layer.gte(LAYERS_AVAIL)
            ? Decimal.add(player.i.highest_layer, index).sub(LAYERS_AVAIL - 1)
            : D(index)
}

function calculate_reward_total_per_loop() {
    for (let set in REWARD_LIST) {
        const rewards = {}
        for (let i = 0; i < REWARD_LIST[set].list.length; i++) {
            for (let j = 0; j < REWARD_LIST[set].list[i].length; j++) {
                rewards[REWARD_LIST[set].list[i][j].type] = (rewards[REWARD_LIST[set].list[i][j].type] ?? D(0)).add(REWARD_LIST[set].list[i][j].amt)
            }
        }
        REWARD_LIST[set].total_per_loop = rewards
    }
}

/*
1: unlock l_n buyable 1
  looped: add 1 free level to l_n buyable 1
2: boost l_n by 2x
3: boost l_n based on l_n-1 by x l_n-1.max(1).log10().div(5).add(1).root(n)
4: boost l_n based on l_n by x l_n.max(1).log10().add(1).sqrt().sub(1).div(2 + 2n).pow10()
5: unlock l_n buyable 2
  looped: add 1 free level to l_n buyable 2
6: boost l_n-1 by 3x
7: ditto 1
8: ditto 3
9. ditto 2
10. unlock l_n buyable 3
  looped: add 1 free level to l_n buyable 3
11. ditto 2
12. ditto 1
13. ditto 6
14. ditto 7
15. ditto 5
16. ditto 3
17. boost l_n by x(2+n)
18. ditto 2
19. ditto 4
20. 3x ditto 1 and 5
21. ditto 6
22. ditto 7
23. ditto 2
24. ditto 3
25. 2x ditto 5
26. boost l_n-1 by x l_n.max(1).log10().add(1).pow(0.5n)
27. ditto 1
28. ditto 6
29. ditto 2
30. 2x ditto 17
31. ditto 2
32. ditto 5
33. ditto 26
34. ditto 4
35. ditto 10
36. ditto 2
37. ditto 2
38. ditto 3
39. ditto 17
40. ditto 2, 3, 4, 17
*/

const REWARD_LIST = {
    set1: {
        list: [
            [{ type: "buy_1", amt: D(1) }], // buyable 1
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "pre_1", amt: D(1) }], // l_n-1.max(1).log10().div(5).add(1).root(n) boosts current
            [{ type: "slf_1", amt: D(1) }], // l_n.max(1).log10().add(1).sqrt().sub(1).div(2 + 2n).pow10() boost to self
            [{ type: "buy_2", amt: D(1) }], // buyable 2
            [{ type: "pre_2", amt: D(1) }], // x3 flat to previous
            [{ type: "buy_1", amt: D(1) }], // buyable 1
            [{ type: "pre_1", amt: D(1) }], // l_n-1.max(1).log10().div(5).add(1).root(n) boosts current
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "buy_3", amt: D(1) }], // buyable 3
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "buy_1", amt: D(1) }], // buyable 1
            [{ type: "pre_2", amt: D(1) }], // x3 flat to previous
            [{ type: "buy_1", amt: D(1) }], // buyable 1
            [{ type: "buy_2", amt: D(1) }], // buyable 2
            [{ type: "pre_1", amt: D(1) }], // l_n-1.max(1).log10().div(5).add(1).root(n) boosts current
            [{ type: "mul_2", amt: D(1) }], // x(2 + n) flat to current
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "slf_1", amt: D(1) }], // l_n.max(1).log10().add(1).sqrt().sub(1).div(2 + 2n).pow10() boost to self
            [{ type: "buy_1", amt: D(2) }, { type: "buy_2", amt: D(1) }], // buyable 1 (x2) and buyable 2 (x1)
            [{ type: "pre_2", amt: D(1) }], // x3 flat to previous
            [{ type: "buy_1", amt: D(1) }], // buyable 1
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "pre_1", amt: D(1) }], // l_n-1.max(1).log10().div(5).add(1).root(n) boosts current
            [{ type: "buy_2", amt: D(1) }], // buyable 2 (x2)
            [{ type: "pre_3", amt: D(1) }], // xl_n.max(1).log10().add(1).pow(0.5n) boost to previous
            [{ type: "buy_1", amt: D(1) }], // buyable 1
            [{ type: "pre_2", amt: D(1) }], // x3 flat to previous
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "mul_2", amt: D(2) }], // x(2 + n) flat to current (x2)
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "buy_2", amt: D(1) }], // buyable 2
            [{ type: "pre_3", amt: D(1) }], // xl_n.max(1).log10().add(1).pow(0.5n) boost to previous
            [{ type: "slf_1", amt: D(1) }], // l_n.max(1).log10().add(1).sqrt().sub(1).div(2 + 2n).pow10() boost to self
            [{ type: "buy_3", amt: D(1) }], // buyable 3
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "mul_1", amt: D(1) }], // x2 flat to current
            [{ type: "pre_1", amt: D(1) }], // l_n-1.max(1).log10().div(5).add(1).root(n) boosts current
            [{ type: "mul_2", amt: D(1) }], // x(2 + n) flat to current
            [{ type: "mul_1", amt: D(1) }, { type: "pre_1", amt: D(0.75) }, { type: "slf_1", amt: D(0.75) }, { type: "mul_2", amt: D(1) }], // a lot

        ],
        total_per_loop: {}
    }
}

// this MUST be done IMMEDIATELY, it is self contained and therefore should run before any other code takes place
calculate_reward_total_per_loop();

function reward_count(upg_count, set) {
    const rewards = {}
    let intervals = Decimal.div(upg_count, REWARD_LIST[set].list.length).floor()
    for (let reward in REWARD_LIST[set].total_per_loop) {
        rewards[reward] = REWARD_LIST[set].total_per_loop[reward].mul(intervals)
    }

    if (upg_count.lte(1e12)) {
        for (let i = 0; i < upg_count.mod(REWARD_LIST[set].list.length).toNumber(); i++) {
            for (let j = 0; j < REWARD_LIST[set].list[i].length; j++) {
                rewards[REWARD_LIST[set].list[i][j].type] = rewards[REWARD_LIST[set].list[i][j].type].add(REWARD_LIST[set].list[i][j].amt)
            }
        }
    }

    return rewards
}

function reward_eff(upg_count, set, layer_num, index) {
    let prev_layer_amt = D(0)
    if (layer_num.eq(0)) {
        prev_layer_amt = player.i.resources[0]
    } else {
        if (player.i.highest_layer.gte(LAYERS_AVAIL)) {
            for (let i = 0; i <= LAYERS_AVAIL - 2; i++) {
                if (player.i.highest_layer.sub(i).eq(layer_num)) {
                    if ((LAYERS_AVAIL - 2) - i === 0) {
                        // use the formula for prestige layer resources
                        // l_2 = l_1.div(1e20 ^ (1.1 ^ layer#)).root(4 * 1.1 ^ layer#)
                        prev_layer_amt = player.i.resources[1].pow(
                            tmp.i.layer_scaling.root.mul(player.i.highest_layer.sub(1).pow_base(tmp.i.layer_scaling.root_scale))
                        ).mul(
                            tmp.i.layer_scaling.req.pow(player.i.highest_layer.sub(1).pow_base(tmp.i.layer_scaling.req_scale))
                        )
                    } else {
                        prev_layer_amt = player.i.resources[(LAYERS_AVAIL - 2) - i]
                    }

                }
            }
        } else {
            prev_layer_amt = player.i.resources[layer_num.sub(1).max(0).toNumber()]
        }
    }

    let curr_layer_amt = D(0)
    if (layer_num.eq(0)) {
        curr_layer_amt = player.i.resources[0]
    } else {
        if (player.i.highest_layer.gte(LAYERS_AVAIL)) {
            for (let i = 0; i <= LAYERS_AVAIL - 2; i++) {
                if (player.i.highest_layer.sub(i).eq(layer_num)) {
                    curr_layer_amt = player.i.resources[(LAYERS_AVAIL - 1) - i]
                }
            }
        } else {
            curr_layer_amt = player.i.resources[layer_num.toNumber()]
        }
    }
    
    const reward_list = reward_count(upg_count, set)

    // UPGRADE EFFECTIVENESS GOES HERE
    let effective = D(1)
    if (hasUpgrade('i', 263)) {
        effective = effective.mul(1.05)
    }
    if (hasUpgrade('i', 272)) {
        effective = effective.mul(player.i.upgrade_count[index].div(100).mul(0.01).add(1))
    }

    for (let reward in reward_list) {
        reward_list[reward] = reward_list[reward].mul(effective)
        switch (reward) {
            case "buy_1":
            case "buy_2":
            case "buy_3":
                // first level unlocks buyable, further levels add one free level per upg level
                reward_list[reward] = reward_list[reward].sub(1)
                break;
            case "mul_1":
                // x2 flat to current
                reward_list[reward] = reward_list[reward].pow_base(2)
                break;
            case "mul_2":
                // x(2 + n) flat to current
                reward_list[reward] = reward_list[reward].pow_base(Decimal.mul(2, layer_num.add(1)))
                break;
            case "pre_1":
                // l_n-1.max(1).log10().div(5).add(1).pow(1) boosts current
                reward_list[reward] = reward_list[reward].pow_base(Decimal.max(prev_layer_amt, 1).log10().div(5).add(1).pow(1))
                break;
            case "pre_2":
                // x3 flat to previous
                reward_list[reward] = reward_list[reward].pow_base(Decimal.pow(4, layer_num.add(1)))
                break;
            case "pre_3":
                // xl_n.max(1).log10().add(1).pow(0.5n) boost to previous
                reward_list[reward] = reward_list[reward].pow_base(Decimal.max(curr_layer_amt, 1).log10().add(1).pow(layer_num.add(1).mul(0.5)))
                break;
            case "slf_1":
                // l_n.max(1).log10().add(1).sqrt().sub(1).div(2 + 2n).pow10() boost to self
                reward_list[reward] = reward_list[reward].pow_base(Decimal.max(curr_layer_amt, 1).log10().add(1).sqrt().sub(1).div(layer_num.mul(3).add(5)).pow10())
                break;
            default:
                throw new Error(`invalid reward ${reward} in reward_eff (${upg_count}, ${set}, ${layer_num})`)
        }
    }

    return reward_list
}

function next_upg_disp(upg_count, set, layer_num, index) {
    // todo: optimize this somehow
    // or make this a data thingy in layer i
    // idk
    const curr_count = reward_count(upg_count, set)
    const next_count = reward_count(upg_count.add(1), set)
    const diff_count = {}
    for (let reward in curr_count) {
        diff_count[reward] = next_count[reward].sub(curr_count[reward])
    }

    const curr_effs = reward_eff(upg_count, set, layer_num, index)
    const next_effs = reward_eff(upg_count.add(1), set, layer_num, index)
    const diffs = {}
    for (let reward in curr_effs) {
        switch (reward) {
            case "buy_1":
            case "buy_2":
            case "buy_3":
                if (diff_count[reward].gt(0)) {
                    diffs[reward] = next_effs[reward].sub(curr_effs[reward])
                }
                break;
            case "mul_1":
            case "mul_2":
            case "pre_1":
            case "pre_2":
            case "pre_3":
            case "slf_1":
                if (diff_count[reward].gt(0)) {
                    diffs[reward] = next_effs[reward].div(curr_effs[reward])
                }
                break;
            default:
                throw new Error(`invalid reward in next_upg_disp (${upg_count}, ${set}, ${layer_num}, ${index})`)
        }
    }

    for (let reward in diff_count) {
        if (diff_count[reward].gt(0)) {
            switch (reward) {
                case "buy_1":
                    diffs[reward] = curr_effs[reward].gte(0)
                        ? `+${format(diffs[reward])} free level(s) to ${get_infl_name(layer_num)} Buyable 1`
                        : `Unlock ${get_infl_name(layer_num)} Buyable 1`
                    break;
                case "buy_2":
                    diffs[reward] = curr_effs[reward].gte(0)
                        ? `+${format(diffs[reward])} free level(s) to ${get_infl_name(layer_num)} Buyable 2`
                        : `Unlock ${get_infl_name(layer_num)} Buyable 2`
                    break;
                case "buy_3":
                    diffs[reward] = curr_effs[reward].gte(0)
                        ? `+${format(diffs[reward])} free level(s) to ${get_infl_name(layer_num)} Buyable 3`
                        : `Unlock ${get_infl_name(layer_num)} Buyable 3`
                    break;
                case "mul_1":
                case "mul_2":
                    diffs[reward] = `&times;${format(diffs[reward], 1)} to ${get_infl_name(layer_num)} gain`
                    break;
                case "pre_1":
                    diffs[reward] = `&times;${format(diffs[reward], 2)} to ${get_infl_name(layer_num)} gain based on ${get_infl_name(layer_num.sub(1).max(0))}`
                    break;
                case "pre_2":
                    diffs[reward] = `&times;${format(diffs[reward], 2)} to ${get_infl_name(layer_num.sub(1).max(0))} gain`
                    break;
                case "pre_3":
                    diffs[reward] = `&times;${format(diffs[reward], 2)} to ${get_infl_name(layer_num.sub(1).max(0))} gain based on ${get_infl_name(layer_num)}`
                    break;
                case "slf_1":
                    diffs[reward] = `&times;${format(diffs[reward], 2)} to ${get_infl_name(layer_num)} gain based on ${get_infl_name(layer_num)}`
                    break;
                default:
                    throw new Error(`invalid reward in next_upg_disp (${upg_count}, ${set}, ${layer_num}, ${index})`)
            }
        }
    }

    let txt = ``
    let amt = 0;
    let cap = diffs
    for (let reward in diffs) {
        txt += diffs[reward] + ' '
    }

    return txt
}

function reset_upg_descs(index) { 
    let layer_num = index === 0
                ? D(0)
                : player.i.highest_layer.gte(LAYERS_AVAIL)
                    ? Decimal.add(player.i.highest_layer, index).sub(LAYERS_AVAIL - 1)
                    : D(index)

    for (let index_2 = 0; index_2 < LAYERS_AVAIL; index_2++) {
        let str = next_upg_disp(player.i.upgrade_count[index].add(index_2), "set1", layer_num, index_2)

        player.i.upg_disp[index][index_2] = str
    }
}

function get_infl_upg_cost(layer, num) {
    let eff = num
    if (hasUpgrade('i', 241)) {
        eff = eff.mul(0.95)
    }
    if (hasUpgrade('i', 251)) {
        eff = eff.mul(0.95)
    }

    let cost = D(1.05).add(Decimal.mul(layer, 0.03)).pow(eff.pow(2)).mul(D(2).add(Decimal.mul(layer, 0.5)).pow(eff)).mul(10);
    return cost
}

function get_infl_upg_target(layer, resource) {
    if (Decimal.lt(resource, 10)) {
        return D(0)
    }

    let a = D(1.05).add(Decimal.mul(layer, 0.03)).log10()
    let b = D(2).add(Decimal.mul(layer, 0.5)).log10()
    let c = D(10).log10()
    let target = resource.log10().sub(c).mul(a).mul(4).add(b.pow(2)).sqrt().sub(b).div(a).div(2);

    if (hasUpgrade('i', 251)) {
        target = target.div(0.95)
    }
    if (hasUpgrade('i', 241)) {
        target = target.div(0.95)
    }
    return target
}

function get_infl_name(layer) {
    if (Decimal.lt(layer, 0)) {
        return `NEGATIVE`
        return `-${get_infl_name(Decimal.neg(layer))}`
    }
    let txt = LAYER_NAMES[Decimal.mod(layer, LAYER_NAMES.length).toNumber()]
    txt = txt.slice(0, 1).toUpperCase() + txt.slice(1, txt.length)

    if (Decimal.gte(layer, LAYER_NAMES.length)) {
        txt += `<sup>${format(Decimal.div(layer, LAYER_NAMES.length).add(1).floor())}</sup>`
    }
    return txt
}

addLayer('i', {
    name: "inf. layers", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: 'I', // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 3, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    row: 2, // Row the layer is in on the tree (0 is the first row)
	branches: ['a'],
    hotkeys: [
    ],
    layerShown(){ return challengeCompletions('a', 18).gte(1) },
    startData() { 
        return {
            stun: 0,
            unlocked: true,
            highest_layer: D(0),
            best_lp_highest_layer: D(0),
            // store the first and then the last 7 layers
            resources: [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
            prev_upg_count: [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
            upgrade_count: [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
            upg_disp: [[], [], [], [], [], [], [], []],
            upg_disp_cooldowns: [0, 0, 0, 0, 0, 0, 0, 0],
            meta_prest: D(0),
            total_meta_prest: D(0),
            layer_points_used: D(0),
            timeInMP: D(0)
        }
    },
    color: "#ffffff",
    requires: D(0), // Can be a function that takes requirement increases into account
    resource: "alpha", // Name of prestige currency
    update(diff) {
        if (typeof player.i.resources != "object") {
            player.i.resources = [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)]
        }

        // hardcode 8
        for (let i = 0; i < 8; i++) {
            if (player.i.resources[i] === undefined) {
                player.i.resources[i] = D(0)
                player.i.prev_upg_count[i] = D(0)
                player.i.upgrade_count[i] = D(0)
                player.i.upg_disp[i] = []
                player.i.upg_disp_cooldowns[i] = 0
            }
        }

        player.i.best_lp_highest_layer = Decimal.max(player.i.best_lp_highest_layer, player.i.highest_layer)
        player.i.timeInMP = Decimal.add(player.i.timeInMP, D(1).mul(player.globalTS).mul(diff))

        // all 11-15 to 85 upgrades are repeatable, 
        const UNSAFE_UPGRADES = [11, 12, 13, 14, 15, 21, 22, 23, 24, 25, 31, 32, 33, 34, 35, 41, 42, 43, 44, 45, 51, 52, 53, 54, 55, 61, 62, 63, 64, 65, 71, 72, 73, 74, 75, 81, 82, 83, 84, 85]
        player.i.upgrades = player.i.upgrades.filter((upg) => { return !UNSAFE_UPGRADES.includes(upg) })

        player.i.stun--
        
        for (let i = 0; i < LAYERS_AVAIL; i++) {
            player.i.upg_disp_cooldowns[i]--

            if (player.i.upg_disp_cooldowns[i] < 0) {
                reset_upg_descs(i)
                if (Decimal.neq(player.i.prev_upg_count[i], player.i.upgrade_count[i])) {
                    player.i.upg_disp_cooldowns[i] = 1
                } else {
                    player.i.upg_disp_cooldowns[i] = 20
                }
            }

            player.i.prev_upg_count[i] = player.i.upgrade_count[i]
        }

        if (player.i.stun < 0 && challengeCompletions('a', 18).gte(1)) {
            for (let i = 0; i < LAYERS_AVAIL; i++) {
                let automation_offset = 0
                if (hasMilestone('i', 1)) { automation_offset++ }
                if (hasMilestone('i', 3)) { automation_offset++ }

                if (player.i.highest_layer.gte(get_layer_num_from_index(i).add(3 - automation_offset))) {
                    player.i.upgrade_count[i] = get_infl_upg_target(get_layer_num_from_index(i), player.i.resources[i]).ceil()
                    tmp.i.buyables[11 + (10 * i)].buyMax()
                    tmp.i.buyables[12 + (10 * i)].buyMax()
                    tmp.i.buyables[13 + (10 * i)].buyMax()
                }

                let gen = D(0)

                if (player.i.highest_layer.gte(get_layer_num_from_index(i).add(2 - automation_offset)) || i === 0) {
                    gen = tmp.i.resource_gain[i]
                }
    
                player.i.resources[i] = Decimal.add(player.i.resources[i], gen.mul(player.globalTS).mul(diff))
    
                if (i === 0) {
                    player.i.points = player.i.resources[0]
                    player.i.total = Decimal.add(player.i.total, gen.mul(player.globalTS).mul(diff))
                    player.i.best = Decimal.max(player.i.best, player.i.points)
                }
            }
        }
    },
    alpha_pow() {
        let pow = D(1)
        pow = pow.mul(tmp.i.buyables[203].effect)
        return pow
    },
    non_alpha_resource_pow() {
        let pow = D(1)
        return pow
    },
    layer_scaling() {
        const obj = {
            req: D(1e20),
            req_scale: D(1.1),
            root: D(4),
            root_scale: D(1.1)
        }

        obj.root = obj.root.div(tmp.i.non_alpha_resource_pow)
        
        return obj
    },
    estimated_layer_from_alpha() {
        // let x = player.i.best.max(10).log10().log10()
        // let a = tmp.i.layer_scaling.root.log10()
        // let b = tmp.i.layer_scaling.root_scale.log10()
        // let c = tmp.i.layer_scaling.req.log10().log10().neg()
        // let d = tmp.i.layer_scaling.req_scale.log10().neg()

        // return invQuad(x, b.div(2), a.sub(d).sub(b.mul(1.5)), d.mul(2).add(b).sub(a).sub(c))

        if (player.i.resources[0].lt(tmp.i.layer_scaling.req)) {
            // the function will break for alpha too low
            return D(1)
        }
        return ai_assisted_layer_inverse_from_alpha(player.i.resources[0].log10(), tmp.i.layer_scaling.req, tmp.i.layer_scaling.req_scale, tmp.i.layer_scaling.root, tmp.i.layer_scaling.root_scale)
    },
    estimated_partial_layer_from_highest() {
        // let a = tmp.i.layer_scaling.root.mul(tmp.i.layer_scaling.root_scale.pow(player.i.highest_layer)).log10()
        // let b = tmp.i.layer_scaling.root_scale.log10()
        // let c = tmp.i.layer_scaling.req.pow(tmp.i.layer_scaling.req_scale.pow(player.i.highest_layer)).log10().log10().neg()
        // let d = tmp.i.layer_scaling.req_scale.log10().neg()
        // // .min(c) to cap it
        // let x = player.i.resources[player.i.highest_layer.min(LAYERS_AVAIL - 1).toNumber()].max(10).log10().log10().min(c.neg())

        // return invQuad(x, b.div(2), a.sub(d).sub(b.mul(1.5)), d.mul(2).add(b).sub(a).sub(c)).add(player.i.highest_layer)

        if (player.i.resources[player.i.highest_layer.min(LAYERS_AVAIL - 1).toNumber()].lt(10)) {
            return player.i.highest_layer
        }

        let a = tmp.i.layer_scaling.req.pow(tmp.i.layer_scaling.req_scale.pow(player.i.highest_layer))
        let b = tmp.i.layer_scaling.req_scale
        let c = tmp.i.layer_scaling.root.mul(tmp.i.layer_scaling.root_scale.pow(player.i.highest_layer))
        let d = tmp.i.layer_scaling.root_scale
        // the ai_assisted_layer_inverse goes from -something to 2 with the .min
        // .max(0).div(2) to keep it between 0 and 1
        return ai_assisted_layer_inverse_from_alpha(player.i.resources[player.i.highest_layer.min(LAYERS_AVAIL - 1).toNumber()].min(a).log10(), a, b, c, d).max(0).div(2).add(player.i.highest_layer)
    },
    meta_prest_gain() {
        // every layer past 5 (Zeta) increases meta-prestige amount by x layer-5
        // Eta: 1
        // Theta: 2
        // Iota: 6
        // Kappa: 24
        // etc.

        if (tmp.i.estimated_partial_layer_from_highest.lt(6)) {
            return D(0)
        }
        let gain = tmp.i.estimated_partial_layer_from_highest.sub(5).factorial().floor()
        gain = gain.mul(tmp.i.buyables[201].effect)
        return gain
    },
    meta_prest_next() {
        if (tmp.i.meta_prest_gain.lt(1)) {
            return D(6)
        }
        let next = tmp.i.meta_prest_gain.add(1)
        next = next.div(tmp.i.buyables[201].effect)
        next = inverseFact(next.ceil()).add(5)
        return next
    },
    total_rewards() {
        const arr = [{}, {}, {}, {}, {}]
        for (let i = 0; i < LAYERS_AVAIL; i++) {
            arr[i] = reward_count(player.i.upgrade_count[i], "set1")
        }
        return arr
    },
    total_effs() { 
        const arr = [{}, {}, {}, {}, {}]
        for (let i = 0; i < LAYERS_AVAIL; i++) {
            let layer_num = get_layer_num_from_index(i)

            arr[i] = reward_eff(player.i.upgrade_count[i], "set1", layer_num, i)
        }
        return arr
    },
    layer_colors() {
        const arr = [{}, {}, {}, {}, {}, {}]
        for (let i = 0; i < LAYERS_AVAIL + 1; i++) {
            let eff_layer_num = get_layer_num_from_index(i)

            if (eff_layer_num.gte(100)) {
                eff_layer_num = eff_layer_num.div(100).log2().add(1).mul(100)
            }

            arr[i] = {
                main: gRC(Decimal.mul(eff_layer_num, 0.25).toNumber(), 1, 1),
                text: gRC(Decimal.mul(eff_layer_num, 0.25).toNumber(), 1, 0.2),
                cannotBuy: gRC(Decimal.mul(eff_layer_num, 0.25).toNumber(), 0.25, 1),
                canBuy: gRC(Decimal.mul(eff_layer_num, 0.25).toNumber(), 0.75, 1),
            }
        }
        return arr
    },
    resource_mult() {
        // length 9 array here because of the prestige mechanic, you need to know how much l_9 you gain despite you not actually having any data for l_9
        // the data for l_9 will be generated as soon as you prestige for l_9
        const arr = [D(1), D(1), D(1), D(1), D(1), D(1), D(1), D(1), D(1)]
        let current_highest_index = player.i.highest_layer.min(LAYERS_AVAIL - 1).floor().toNumber()
        let highest_layer_boosts_active = true
        if (inChallenge('i', 11)) {
            highest_layer_boosts_active = false
        }

        tmp.i.alpha_mult = {
            buy: D(1),
            upg: D(1),
            layer: D(1),
            other: D(1)
        }

        tmp.i.highest_layer_boost = D(1)
        tmp.i.highest_layer_boost_challenge_lost = D(1)

        let mult_boost = (index, val, type, chal_vuln = true) => {
            if (current_highest_index === index) {
                if (!highest_layer_boosts_active && chal_vuln) {
                    return
                } else {
                    if (chal_vuln) {
                        tmp.i.highest_layer_boost_challenge_lost = tmp.i.highest_layer_boost_challenge_lost.mul(val)
                    }
                }
                tmp.i.highest_layer_boost = tmp.i.highest_layer_boost.mul(val)
            }

            arr[index] = arr[index].mul(val)

            if (index === 0) {
                switch (type) {
                    case "buy":
                        tmp.i.alpha_mult.buy = tmp.i.alpha_mult.buy.mul(val)
                        break
                    case "upg":
                        tmp.i.alpha_mult.upg = tmp.i.alpha_mult.upg.mul(val)
                        break
                    case "layer":
                        tmp.i.alpha_mult.layer = tmp.i.alpha_mult.layer.mul(val)
                        break
                    case "other":
                        tmp.i.alpha_mult.other = tmp.i.alpha_mult.other.mul(val)
                        break
                    default:
                        throw new Error(`invalid type (${type}) in resource_mult -> mult_boost (in alpha mult)`)
                }
            }
        }

        mult_boost(0, tmp.i.buyables[11].effect, "buy", false)

        mult_boost(0, tmp.i.total_effs[0]["mul_1"], "upg", false)
        mult_boost(0, tmp.i.total_effs[0]["mul_2"], "upg", false)
        mult_boost(0, tmp.i.total_effs[0]["pre_1"], "upg", false)
        mult_boost(0, tmp.i.total_effs[0]["pre_2"], "upg", false)
        mult_boost(0, tmp.i.total_effs[0]["pre_3"], "upg", false)
        mult_boost(0, tmp.i.total_effs[0]["slf_1"], "upg", false)

        mult_boost(0, tmp.i.total_effs[1]["pre_2"], "upg")
        mult_boost(0, tmp.i.total_effs[1]["pre_3"], "upg")

        mult_boost(0, tmp.i.resource_eff[1], "layer")
        mult_boost(0, tmp.i.resource_eff[2], "layer")
        mult_boost(0, tmp.i.resource_eff[3], "layer")
        mult_boost(0, tmp.i.resource_eff[4], "layer")
        mult_boost(0, tmp.i.resource_eff[5], "layer")
        mult_boost(0, tmp.i.resource_eff[6], "layer")
        mult_boost(0, tmp.i.resource_eff[7], "layer")

        for (let i = 1; i < LAYERS_AVAIL; i++) {
            mult_boost(i, tmp.i.buyables[11 + 10 * i].effect, "buy", false)
            mult_boost(i, tmp.i.total_effs[i]["mul_1"], "upg", false)
            mult_boost(i, tmp.i.total_effs[i]["mul_2"], "upg", false)
            mult_boost(i, tmp.i.total_effs[i]["pre_1"], "upg", false)
            mult_boost(i, tmp.i.total_effs[i]["slf_1"], "upg", false)

            if (i < LAYERS_AVAIL - 1) {
                mult_boost(i, tmp.i.total_effs[i + 1]["pre_2"], "upg")
                mult_boost(i, tmp.i.total_effs[i + 1]["pre_3"], "upg")
    
                mult_boost(i, tmp.i.resource_eff[i + 1], "layer")
            }
            if (i < LAYERS_AVAIL - 2) {
                mult_boost(i, tmp.i.resource_eff[i + 2], "layer")
            }
            if (i < LAYERS_AVAIL - 3) {
                mult_boost(i, tmp.i.resource_eff[i + 3], "layer")
            }
            if (i < LAYERS_AVAIL - 4) {
                mult_boost(i, tmp.i.resource_eff[i + 4], "layer")
            }
            if (i < LAYERS_AVAIL - 5) {
                mult_boost(i, tmp.i.resource_eff[i + 5], "layer")
            }
            if (i < LAYERS_AVAIL - 6) {
                mult_boost(i, tmp.i.resource_eff[i + 6], "layer")
            }
        }

        if (hasUpgrade('i', 213)) {
            mult_boost(0, 1e4, "other")
        }

        if (hasUpgrade('i', 223)) {
            mult_boost(0, 1e5, "other")
            mult_boost(current_highest_index, 15, "other")
        }

        if (hasUpgrade('i', 233)) {
            mult_boost(0, 1e6, "other")
            mult_boost(current_highest_index, 60, "other")
        }
        
        if (hasUpgrade('i', 701)) {
            mult_boost(0, upgradeEffect('i', 701), "other")
        }

        if (hasUpgrade('i', 703)) {
            mult_boost(current_highest_index, upgradeEffect('i', 703), "other")
        }

        if (hasUpgrade('i', 201)) {
            mult_boost(current_highest_index, 25, "other")
        }
        
        for (let i = 0; i < arr.length; i++) {
            mult_boost(i, tmp.i.layer_point_eff, "other")
            
            if (hasUpgrade('i', 211)) {
                mult_boost(i, 10, "other")
            }
            if (hasUpgrade('i', 221)) {
                mult_boost(i, 20, "other")
            }
            if (hasUpgrade('i', 231)) {
                mult_boost(i, upgradeEffect('i', 231), "other")
            }
            if (hasUpgrade('i', 704)) {
                mult_boost(i, upgradeEffect('i', 704), "other")
            }
        }

        arr[0] = arr[0].pow(tmp.i.alpha_pow)
        tmp.i.alpha_mult.buy = tmp.i.alpha_mult.buy.pow(tmp.i.alpha_pow)
        tmp.i.alpha_mult.upg = tmp.i.alpha_mult.upg.pow(tmp.i.alpha_pow)
        tmp.i.alpha_mult.layer = tmp.i.alpha_mult.layer.pow(tmp.i.alpha_pow)
        tmp.i.alpha_mult.other = tmp.i.alpha_mult.other.pow(tmp.i.alpha_pow)
        for (let i = 1; i < arr.length; i++) {
            arr[i] = arr[i].pow(tmp.i.non_alpha_resource_pow)
        }

        return arr
    },
    resource_gain() {
        // length 9 array here because of the prestige mechanic, you need to know how much l_9 you gain despite you not actually having any data for l_9
        // the data for l_9 will be generated as soon as you prestige for l_9
        const arr = [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)]
        arr[0] = D(1)

        if (player.i.highest_layer.gte(LAYERS_AVAIL)) {
            arr[1] = player.i.resources[0].max(1).log10().div(
                tmp.i.layer_scaling.root.pow(
                    (player.i.highest_layer.sub(LAYERS_AVAIL - 3)).sub(1)
                ).mul(
                    tmp.i.layer_scaling.root_scale.pow(
                        (player.i.highest_layer.sub(LAYERS_AVAIL - 3)).pow(2).sub((player.i.highest_layer.sub(LAYERS_AVAIL - 3)).mul(3)).add(2).div(2)
                    )
                )
            ).pow10()
        } else {
            // l_2 = l_1.div(1e20 ^ (1.1 ^ layer#)).root(4 * 1.1 ^ layer#)
            arr[1] = player.i.resources[0].div(tmp.i.layer_scaling.req).root(tmp.i.layer_scaling.root).floor()
        }

        for (let i = 2; i < LAYERS_AVAIL + 1; i++) {
            arr[i] = player.i.resources[i - 1].div(
                tmp.i.layer_scaling.req.pow(tmp.i.layer_scaling.req_scale.pow(get_layer_num_from_index(i - 1)))
            ).root(
                tmp.i.layer_scaling.root.pow(tmp.i.layer_scaling.root_scale.pow(get_layer_num_from_index(i - 1)))
            ).floor()
        }

        for (let i = 0; i < LAYERS_AVAIL; i++) {
            arr[i] = arr[i].mul(tmp.i.resource_mult[i])
        }

        return arr
    },
    resource_next() {
        const arr = [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)]
        // this is used for the next one, so arr[0] actually means arr[0] needed for next arr[1] point

        arr[0] = tmp.i.resource_gain[1] 
        
        arr[0] = arr[0].div(tmp.i.resource_mult[1])

        arr[0] = arr[0].add(1)
        if (player.i.highest_layer.gte(LAYERS_AVAIL)) {
            arr[0] = arr[0].log10().mul(
                tmp.i.layer_scaling.root.pow(
                    (player.i.highest_layer.sub(LAYERS_AVAIL - 3)).sub(1)
                ).mul(
                    tmp.i.layer_scaling.root_scale.pow(
                        (player.i.highest_layer.sub(LAYERS_AVAIL - 3)).pow(2).sub((player.i.highest_layer.sub(LAYERS_AVAIL - 3)).mul(3)).add(2).div(2)
                    )
                )
            ).pow10()
        } else {
            arr[0] = arr[0].pow(
                tmp.i.layer_scaling.root
            ).mul(
                tmp.i.layer_scaling.req
            )
        }

        for (let i = 1; i < LAYERS_AVAIL; i++) {
            arr[i] = tmp.i.resource_gain[i + 1]

            arr[i] = arr[i].div(tmp.i.resource_mult[i + 1])

            arr[i] = arr[i].add(1)

            // why?
            // why 0 and why is this not i ??
            // fucking weird man...
            arr[i] = arr[i].pow(
                tmp.i.layer_scaling.root.pow(
                    tmp.i.layer_scaling.root_scale.pow(get_layer_num_from_index(i))
                )
            ).mul(
                tmp.i.layer_scaling.req.pow(
                    tmp.i.layer_scaling.req_scale.pow(get_layer_num_from_index(i))
                )
            )
        }
        return arr
    },
    resource_eff() {
        const arr = [D(1), D(1), D(1), D(1), D(1), D(1), D(1), D(1)]
        // arr[1] is used for arr[1] boosting arr[0], this one uses a varied formula due to layer compression
        // formulae pending

        arr[0] = Decimal.max(player.i.best, 10).log10().log2().div(10).add(1)

        let boost_formula = (layer, amt) => {
            let eff = Decimal.pow(amt.add(1), layer.sub(1).mul(0.25).add(0.75))
            if (player.i.highest_layer.gte(LAYERS_AVAIL)) {
                if (layer.eq(1)) {
                    eff = amt.add(1).pow(tmp.i.layer_scaling.root.pow(
                        (player.i.highest_layer.sub(2)).sub(1)
                    ).mul(
                            tmp.i.layer_scaling.root_scale.pow(
                                (player.i.highest_layer.sub(2)).pow(2).sub((player.i.highest_layer.sub(2)).mul(3)).add(2).div(2)
                            )
                        )
                    )
                }
            }

            if (amt.gt(0)) {
                eff = eff.mul(layer.factorial())
            }

            // softcap required otherwise you inflate :D
            let softcapStart = D(1e12)
            let softcapPower = D(1)
            softcapPower = softcapPower.mul(tmp.i.buyables[204].effect)

            if (eff.gte(softcapStart)) {
                eff = eff.log10().log(softcapStart.log10()).ln().div(softcapPower).add(1).pow(softcapPower).pow_base(softcapStart.log10()).pow10()
            }
            return eff
        }

        if (player.i.highest_layer.gte(LAYERS_AVAIL)) {
            // estimate layer_1 to be layer_0.div(req).root(root) based on the fact that all other bonuses scale sub-exponentially (dilate or log) so they will be come negligible (hopefully)
            arr[1] = boost_formula(D(1), player.i.resources[0].div(tmp.i.layer_scaling.req).root(tmp.i.layer_scaling.root))
            for (let i = 2; i < LAYERS_AVAIL; i++) {
                arr[i] = boost_formula(player.i.highest_layer.add(i).sub(LAYERS_AVAIL - 1), player.i.resources[i])
            }
        } else {
            arr[1] = boost_formula(D(1), player.i.resources[1])
            for (let i = 2; i < LAYERS_AVAIL; i++) {
                arr[i] = boost_formula(D(i), player.i.resources[i])
            }
        }
        return arr
    },
    doReset() {
        // not here because rebirth and alternate resets also reset this
        return
    },
    do_meta_prest_reset() {
        if (tmp.i.meta_prest_gain.lt(1)) {
            if (!confirm("Are you sure you want to do this? At your current state, you will not gain any Meta-Prestige.")) {
                return
            }
        }

        player.i.meta_prest = Decimal.add(player.i.meta_prest, tmp.i.meta_prest_gain)
        player.i.total_meta_prest = Decimal.add(player.i.total_meta_prest, tmp.i.meta_prest_gain)

        player.i.timeInMP = D(0)
        player.i.highest_layer = D(0)
        player.i.stun = 1
        
        for (let i = 0; i < LAYERS_AVAIL; i++) {
            player.i.resources[i] = D(0)
            player.i.prev_upg_count[i] = D(0)
            player.i.upgrade_count[i] = D(0)
            player.i.upg_disp[i] = []
            player.i.upg_disp_cooldowns[i] = 0
            player.i.buyables[11 + (i * 10)] = D(0)
            player.i.buyables[12 + (i * 10)] = D(0)
            player.i.buyables[13 + (i * 10)] = D(0)
        }
    },
    layer_point_gain() {
        let gains = { highest_layer: D(0), mp: D(0) }
        // gain 1 LP every layer after Eta (Layer 7)
        gains.highest_layer = player.i.best_lp_highest_layer.sub(6).max(0).floor()
        // gain 1 LP every log4 of total MP
        gains.mp = player.i.total_meta_prest.lt(1) 
            ? D(0) 
            : player.i.total_meta_prest.log(4).max(0).floor().add(1)

        if (gains.mp.gte(4)) {
            let scal_start = D(4)
            let growth = D(4).log10()
            let scal_pow = D(2).log10()

            let a = scal_pow.div(2)
            let b = scal_start.mul(-2).add(1).div(2).mul(scal_pow).add(growth)
            let c = scal_start.pow(2).sub(scal_start).div(2).mul(scal_pow)
            gains.mp = invQuad(player.i.total_meta_prest.log10(), a, b, c).floor()
        }
        // requirement scales 2x every LP past 8 from MP
        // 4^8 -> 65536
        // growth = g = 4
        // scale_start = s = 8
        // scale_pow = p = 2
        // inv. of g^x * p^((x-s+1)(x-s)/2)
        /*
        g^x * p^((x-s+1)(x-s)/2)
        log-space:
        ln(g) x + ln(p) ((x-s+1)(x-s)/2)
            (x-s+1)(x-s)
            x^2 - 2xs + s^2 + x - s
            x^2 + (1 - 2s)x + (s^2 - s)
        ln(g) x + ln(p) (1/2 x^2 + 1/2(1 - 2s)x + 1/2(s^2 - s))
        ln(g) x + 1/2 ln(p) x^2 + 1/2(1 - 2s)ln(p)x + 1/2(s^2 - s)ln(p)
        1/2 ln(p) x^2 + (1/2(1 - 2s)ln(p) + ln(g))x + 1/2(s^2 - s)ln(p)

        a = 1/2 ln(p)
        b = 1/2(1 - 2s)ln(p) + ln(g)
        c = 1/2(s^2 - s)ln(p)
        */

        let pts = gains.highest_layer.add(gains.mp)

        return pts
    },
    layer_point_eff() {
        // each LP gained boosts each layer by +1x
        let eff = tmp.i.layer_point_gain.add(1).pow(2)
        return eff
    },
    buyables: (() => {
        const upgrades = {
            ...(() => {
                const obj = {};
                for (let i = 0; i < LAYERS_AVAIL; i++) {
                    for (let j = 0; j < 3; j++) {
                        let id = 11 + (10 * i) + j;

                        obj[id] = {
                            type: i,
                            num: j + 1,
                            layer_num() {
                                return get_layer_num_from_index(i)
                            },
                            get costD() {
                                const obj = {
                                    type: 0, exp: 0, 
                                    main: [
                                        [D(10),    D(1000), D(1e6)][j],
                                        [D(2),     D(10),   D(1e3)][j],
                                        [D(1.075), D(2),    D(10)][j]
                                    ]
                                }

                                if (j === 0) {
                                    obj.main[0] = D(10)
                                    obj.main[1] = D(2).add(this.layer_num().mul(0.5))
                                    obj.main[2] = D(1.075).add(this.layer_num().mul(0.005))
                                }

                                if (j === 1) {
                                    obj.main[0] = D(1000)
                                    obj.main[1] = D(10).add(this.layer_num().mul(5))
                                    obj.main[2] = D(2).add(this.layer_num().mul(0.5))
                                }

                                if (j === 2) {
                                    obj.main[0] = D(1e6)
                                    obj.main[1] = D(1e3).mul(this.layer_num().pow_base(4))
                                    obj.main[2] = D(10).mul(this.layer_num().pow_base(2))
                                }

                                return obj
                            },
                            unlocked() { return tmp.i.total_rewards[i]["buy_" + (j + 1)].gte(1) },
                            unavail() {
                                let x = tmp.i.total_rewards[i]["buy_" + (j + 1)].lt(1)
                                return x
                            },
                            freeLevels(x) {
                                let free = D(0)

                                if (j === 0) {
                                    free = free.add(tmp.i.total_effs[i]["buy_1"].sub(1).max(0))
                                }
                                if (j === 1) {
                                    free = free.add(tmp.i.total_effs[i]["buy_2"].sub(1).max(0))
                                }
                                if (j === 2) {
                                    free = free.add(tmp.i.total_effs[i]["buy_3"].sub(1).max(0))
                                }

                                if (j === 0) {
                                    if (hasUpgrade('i', 212)) {
                                        free = free.add(4)
                                    }
                                }
                                if (j === 1) {
                                    if (hasUpgrade('i', 222)) {
                                        free = free.add(2)
                                    }
                                }
                                if (j === 2) {
                                    if (hasUpgrade('i', 232)) {
                                        free = free.add(1)
                                    }
                                }

                                if (hasUpgrade('i', 271)) {
                                    if (j === 0 || j === 1) {
                                        free = free.add(tmp.i.buyables[id + 1].freeLevels.add(player.i.buyables[id + 1]).mul(upgradeEffect('i', 271)))
                                    }
                                }
                                return free
                            },
                            preEffect(x, override) {
                                let eff = D(x)

                                let base = [
                                    i === 0
                                        ? D(1.625)
                                        : D(1.5)
                                    , D(0.1), D(0.01)][j]
                                if (j === 0) {
                                    base = base.add(tmp.i.buyables[id + 1].effect)
                                }
                                if (j === 1) {
                                    base = base.add(tmp.i.buyables[id + 1].effect)
                                }
                                if (j === 2) {
                                    base = base.add(tmp.i.buyables[202].effect)
                                }

                                eff = eff.add(this.freeLevels())

                                if (hasUpgrade('i', 702)) {
                                    eff = eff.mul(upgradeEffect('i', 702))
                                }
                                if (hasUpgrade('i', 263)) {
                                    eff = eff.mul(1.05)
                                }

                                if (j === 0) {
                                    eff = base.pow(eff)
                                } else {
                                    eff = base.mul(eff)
                                }

                                return eff;
                            },
                            dispEffect() {
                                const currEffect = this.effect(player.i.buyables[id])
                                switch (j) {
                                    case 0:
                                        return `Multiply ${get_infl_name(this.layer_num())} by &times;${format(currEffect, 1)}.`
                                    case 1:
                                        return `+${format(currEffect, 2)} effect base to ${get_infl_name(this.layer_num())} Buyable 1`
                                    case 2:
                                        return `+${format(currEffect, 2)} effect base to ${get_infl_name(this.layer_num())} Buyable 2`
                                    default:
                                        throw new Error(`[Layer: i, Type: buyable, ID: ${id}] invalid j value for disp effect!`)
                                }
                            },
                            dispEffBase() {
                                const currEffect = this.effect(player.i.buyables[id])
                                const nextEffect = this.effect(player.i.buyables[id].add(1))
                                switch (j) {
                                    case 0:
                                        if (player.i.buyables[id].gte(1e12)) {
                                            return `Multiply ${get_infl_name(this.layer_num())} by &times;${format(nextEffect.root(player.i.buyables[id]), 1)}.`
                                        } else {
                                            return `Multiply ${get_infl_name(this.layer_num())} by &times;${format(nextEffect.div(currEffect), 1)}.`
                                        }
                                    case 1:
                                        if (player.i.buyables[id].gte(1e12)) {
                                            return `+${format(nextEffect.div(player.i.buyables[id]), 2)} effect base to ${get_infl_name(this.layer_num())} Buyable 1`
                                        } else {
                                            return `+${format(nextEffect.sub(currEffect), 2)} effect base to ${get_infl_name(this.layer_num())} Buyable 1`
                                        }
                                        case 2:
                                        if (player.i.buyables[id].gte(1e12)) {
                                            return `+${format(nextEffect.div(player.i.buyables[id]), 2)} effect base to ${get_infl_name(this.layer_num())} Buyable 2`
                                        } else {
                                            return `+${format(nextEffect.sub(currEffect), 2)} effect base to ${get_infl_name(this.layer_num())} Buyable 2`
                                        }
                                    default:
                                        throw new Error(`[Layer: i, Type: buyable, ID: ${id}] invalid j value for disp effect!`)
                                }
                            },
                            scaleModifEffective(x) {
                                if (hasUpgrade('i', 252)) {
                                    x = x.mul(0.95)
                                }
                                return x
                            },
                            scaleModifCost(x) {
                                return x
                            },
                            scaleModifTarEff(x) {
                                if (hasUpgrade('i', 252)) {
                                    x = x.div(0.95)
                                }
                                return x
                            },
                            scaleModifTarCost(x) {
                                return x
                            },
                            style() {
                                const obj = {}
                                obj["background-color"] = this.canAfford()
                                    ? tmp.i.layer_colors[i].canBuy
                                    : tmp.i.layer_colors[i].cannotBuy
                                obj["color"] = tmp.i.layer_colors[i].text
                                obj["width"] = "160px"
                                obj["height"] = "160px"

                                return obj
                            }
                        }
                    }
                }
                return obj
            })(),
            201: {
                type: 20,
                num: 1,
                get costD(){
                    const obj = {type: 0, exp: 0, main: [D(10), D(1.4), D(1.002)]}
                    return obj
                },
                unlocked() { return true },
                unavail() {
                    let x = false
                    return x
                },
                preEffect(x, override) {
                    let eff = D(x)

                    if (!override) {

                    }

                    eff = Decimal.mul(eff, 0.5).add(1).mul(eff.div(25).floor().pow_base(2))
                    return eff
                },
                dispEffect() {
                    const currEffect = this.effect(player.i.buyables[201])
                    return `Multiply Meta-Prestige gain by ${format(currEffect, 2)}&times;. Every 25 levels this effect is multiplied by 2.`
                },
                dispEffBase() {
                    const currEffect = this.effect(player.i.buyables[201])
                    const nextEffect = this.effect(player.i.buyables[201].add(1))
                    return `Multiply Meta-Prestige gain by +${format(nextEffect.sub(currEffect), 2)}&times;. Every 25 levels this effect is multiplied by 2.`
                },
                scaleModifEffective(x) {
                    return x
                },
                scaleModifCost(x) {
                    return x
                },
                scaleModifTarEff(x) {
                    return x
                },
                scaleModifTarCost(x) {
                    return x
                },
            },
            202: {
                type: 20,
                num: 2,
                get costD(){
                    const obj = {type: 0, exp: 0, main: [D(20), D(1.5), D(1.01)]}
                    return obj
                },
                unlocked() { return true },
                unavail() {
                    let x = false
                    return x
                },
                preEffect(x, override) {
                    let eff = D(x)

                    if (!override) {

                    }

                    eff = Decimal.mul(eff, 0.005)
                    return eff
                },
                dispEffect() {
                    const currEffect = this.effect(player.i.buyables[202])
                    return `Add +${format(currEffect, 3)} to All IL Buyable 3 bases.`
                },
                dispEffBase() {
                    const currEffect = this.effect(player.i.buyables[202])
                    const nextEffect = this.effect(player.i.buyables[202].add(1))
                    return `Add +${format(nextEffect.sub(currEffect), 3)} to All IL Buyable 3 bases.`
                },
                scaleModifEffective(x) {
                    return x
                },
                scaleModifCost(x) {
                    return x
                },
                scaleModifTarEff(x) {
                    return x
                },
                scaleModifTarCost(x) {
                    return x
                },
            },
            203: {
                type: 20,
                num: 3,
                get costD(){
                    const obj = {type: 0, exp: 0, main: [D(40), D(2), D(1.02)]}
                    return obj
                },
                unlocked() { return true },
                unavail() {
                    let x = false
                    return x
                },
                preEffect(x, override) {
                    let eff = D(x)

                    if (!override) {

                    }

                    eff = Decimal.mul(eff, 0.02).add(1)
                    return eff
                },
                dispEffect() {
                    const currEffect = this.effect(player.i.buyables[203])
                    return `Raise Alpha gain to the ^${format(currEffect, 3)}.`
                },
                dispEffBase() {
                    const currEffect = this.effect(player.i.buyables[203])
                    const nextEffect = this.effect(player.i.buyables[203].add(1))
                    return `Raise Alpha gain to the +^${format(nextEffect.sub(currEffect), 3)}.`
                },
                scaleModifEffective(x) {
                    return x
                },
                scaleModifCost(x) {
                    return x
                },
                scaleModifTarEff(x) {
                    return x
                },
                scaleModifTarCost(x) {
                    return x
                },
            },
            204: {
                type: 20,
                num: 4,
                get costD(){
                    const obj = {type: 0, exp: 0, main: [D(1e5), D(10), D(1.1)]}
                    return obj
                },
                unlocked() { return true },
                unavail() {
                    let x = false
                    return x
                },
                preEffect(x, override) {
                    let eff = D(x)

                    if (!override) {

                    }

                    eff = Decimal.mul(eff, 1/(1-0.025) - 1).add(1)
                    return eff
                },
                dispEffect() {
                    const currEffect = this.effect(player.i.buyables[204])
                    return `<br>There exists a softcap to the boosts to previous layers starting at ${format(1e10)}. <br>Weaken the softcap by ${formatPerc(currEffect, 3)}.`
                },
                dispEffBase() {
                    const currEffect = this.effect(player.i.buyables[204])
                    const nextEffect = this.effect(player.i.buyables[204].add(1))
                    return `<br>There exists a softcap to the boosts to previous layers starting at ${format(1e10)}. <br>Weaken the softcap by ${formatPerc(nextEffect.div(currEffect), 3)}.`
                },
                scaleModifEffective(x) {
                    return x
                },
                scaleModifCost(x) {
                    return x
                },
                scaleModifTarEff(x) {
                    return x
                },
                scaleModifTarCost(x) {
                    return x
                },
            },
        };

        for (const upgrade of Object.values(upgrades)) {
            upgrade.effect = (x) => {
                if (upgrade.unavail()) { 
                    return upgrade.preEffect(D(0), true)
                }
                if (Decimal.isNaN(x)) {
                    throw new Error(`[Layer: i, Type: buyable, ID: ${upgrade.id}] NaN detected as input in upgrade type ${upgrade.type} #${upgrade.num} effect!`)
                }

                let eff = upgrade.preEffect(D(x), false)
                if (Decimal.isNaN(x)) {
                    throw new Error(`[Layer: i, Type: buyable, ID: ${upgrade.id}] NaN detected as effect in upgrade type ${upgrade.type} #${upgrade.num} effect!`)
                }
                return eff
            }

            upgrade.cost = (x) => {
                if (upgrade.unavail()) { return D(Infinity) }

                let i, j, k;
                j = x
                k = upgrade.costD.main

                j = upgrade.scaleModifEffective(j)

                if (upgrade.costD.type === 0) {
                    i = k[2].pow(j.pow(2)).mul(k[1].pow(j)).mul(k[0]);
                } else if (upgrade.costD.type === 1) {
                    i = Decimal.pow(k[1], j.pow(k[2])).mul(k[0]);
                }

                i = i.layeradd10(upgrade.costD.exp)
                i = upgrade.scaleModifCost(i)
                return i.round()
            }

            upgrade.target = () => {
                if (upgrade.unavail()) { return D(-1e-12) }

                x = player[upgrade.layer].resources[upgrade.type];

                if (Decimal.lt(x, upgrade.costD.main[0])) { return D(-1e-12) }

                let i, j;
                i = D(x)
                j = upgrade.costD.main
                if (Decimal.isNaN(i)) {
                    throw new Error(`[Layer: i, Type: buyable, ID: ${upgrade.id}] NaN detected in target resource!`)
                }
                i = upgrade.scaleModifTarCost(i)

                if (Decimal.isNaN(i)) {
                    console.info(`PROBLEM FUNCTION:`)
                    console.info(upgrade.scaleModifTarCost)
                    throw new Error(`[Layer: i, Type: buyable, ID: ${upgrade.id}]NaN detected in target of id${upgrade.id} after modifier target cost!`)
                }
                i = i.layeradd10(-upgrade.costD.exp)

                if (Decimal.isNaN(i)) {
                    // it's likely only NaN because the value is too low and the amount of logs would make it NaN
                    // or something earlier up has caused crap to happen, make it default into a 0 value
                    console.warn(`[Layer: i, Type: buyable, ID: ${upgrade.id}] NaN detected (set to 0) after layeradd10 in target of id${upgrade.id} before scaling!`)
                    return D(0)
                }

                // currency less than base cost, we don't need to do anything except for accounting for possible free levels via cost reduction
                if (i.lt(j[0])) {
                    i = D(0)
                } else {
                    if (upgrade.costD.type === 0) {
                        j = upgrade.costD.main.map((x) => Decimal.log10(x));
                        if (j[2].eq(0)) { 
                            i = i.log10().sub(j[0]).div(j[1]);
                        } else {
                            i = i.log10().sub(j[0]).mul(j[2]).mul(4).add(j[1].pow(2)).sqrt().sub(j[1]).div(j[2]).div(2);
                        }
                    } else if (upgrade.costD.type === 1) {
                        j = upgrade.costD.main
                        i = i.div(j[0]).log(j[1]).root(j[2]);
                    }
                }

                if (Decimal.isNaN(i)) {
                    // no clue what's happening
                    console.warn(`[Layer: i, Type: buyable, ID: ${upgrade.id}] NaN detected (set to 0) after layeradd10 in target of id${upgrade.id} after main scaling! (main scaling causing NaN?)`)
                    return D(0)
                }

                if (Decimal.isNaN(i)) {
                    console.warn(`[Layer: i, Type: buyable, ID: ${upgrade.id}] NaN detected (set to 0) after layeradd10 in target of id${upgrade.id} after modifers before scaleModifTarEff! (modifiers causing NaN?)`)
                    return D(0)
                }

                i = upgrade.scaleModifTarEff(i)

                if (Decimal.isNaN(i)) {
                    console.warn(`[Layer: i, Type: buyable, ID: ${upgrade.id}] NaN detected (set to 0) after layeradd10 in target of id${upgrade.id} after scaleModifTarEff! (scaleModifTarEff causing NaN?)`)
                    return D(0)
                }
                return i
            }

            upgrade.title = () => {
                if (upgrade.type === 20) {
                    return `Meta-Prestige Buyable ${upgrade.num}`
                }
                return `${get_infl_name(upgrade.layer_num())} Buyable ${upgrade.num}`
            },

            upgrade.stupidHack = () => {
                return shiftDown
            }

            upgrade.display = () => {
                // console.log(`%cbuyable id ${upgrade.id} detected ${shiftDown?'yes':'no'} shift`, `color: ${shiftDown?'#00FF00':'#FF0000'}`)
                let txt;
                if (upgrade.type === 20) {
                    txt = `You have ${format(player[upgrade.layer].buyables[upgrade.id], 0)} MP Buyable ${upgrade.num}.<br>`
                } else {
                    let thingy = upgrade.freeLevels()
                    txt = `You have ${format(player[upgrade.layer].buyables[upgrade.id], 0)} ${thingy.gte(1) ? '(+' + format(thingy) + ')' : ''} ${get_infl_name(upgrade.layer_num())} Buyable ${upgrade.num}.<br>`
                }

                if (upgrade.stupidHack()) {
                    txt += `Effect Base: `
                    txt += upgrade.dispEffBase()
                    txt += `<br>Base Cost Formula: ` 
                    if (upgrade.costD.exp >= 1) { 
                        for (let i = 0; i < upgrade.costD.exp; i++) {
                            txt += `10<sup>` 
                        }
                    }
                    if (upgrade.costD.type === 0) {
                        txt += `${format(upgrade.costD.main[0])}`
                        if (upgrade.costD.main[1].gt(1)) {
                            txt += ` × ${format(upgrade.costD.main[1], 2)}<sup>n</sup>`
                        }
                        if (upgrade.costD.main[2].gt(1)) {
                            txt += ` × ${format(upgrade.costD.main[2], 3)}<sup>n<sup>2</sup></sup>`
                        }
                    } else if (upgrade.costD.type === 1) {
                        txt += `${format(upgrade.costD.main[0])} × ${format(upgrade.costD.main[1], 2)}<sup>n<sup>${format(upgrade.costD.main[2], 3)}</sup></sup>`
                    }
                    if (upgrade.costD.exp >= 1) { 
                        for (let i = 0; i < upgrade.costD.exp; i++) {
                            txt += `</sup>` 
                        }
                    }

                    // let hasExtra = false
                    // if (upgrade.type === 0 && upgrade.num === 4) {
                    //     if (!hasExtra) {
                    //         txt += `<br>`
                    //     }
                    //     txt += `<br>Scales exponentially after ${format(100)} purchases.`
                    // }
                } else {
                    txt += `Effect: `
                    txt += upgrade.dispEffect() 
                    txt += `<br>Cost: ${format(upgrade.cost())} `
                    if (upgrade.type === 20) {
                        txt += `Meta-Prestige`
                    } else {
                        txt += `${get_infl_name(upgrade.layer_num())}`
                    }
                }
                return txt
            }
            upgrade.canAfford = () => {
                let resource;
                if (upgrade.type === 20) {
                    resource = player.i.meta_prest
                } else {
                    resource = player[upgrade.layer].resources[upgrade.type];
                }

                return Decimal.gte(resource, upgrade.cost());
            }
            upgrade.buy = () => {
                if (upgrade.type < LAYERS_AVAIL) {
                    if (hasMilestone('i', 0)) {
                        upgrade.buyMax()
                        return;
                    }
                }

                if (upgrade.type === 20) {
                    player.i.meta_prest = player.i.meta_prest.sub(upgrade.cost());
                } else {
                    player[upgrade.layer].resources[upgrade.type] = player[upgrade.layer].resources[upgrade.type].sub(upgrade.cost());
                }

                addBuyables(upgrade.layer, upgrade.id, 1);
            };
            upgrade.buyMax = () => {
                setBuyableAmount(upgrade.layer, upgrade.id, upgrade.target().add(1).floor().max(player[upgrade.layer].buyables[upgrade.id]))
            }
        }
        return upgrades;
    })(),
    upgrades: {
        ...(() => {
            const obj = {}
            for (let i = 1; i <= LAYERS_AVAIL; i++) {
                for (let j = 1; j <= 5; j++) {
                    obj[(i * 10) + j] = {
                        layer_num() {
                            return get_layer_num_from_index(i - 1)
                        },
                        title() { return `${get_infl_name(this.layer_num())} Upg. #${format(player.i.upgrade_count[i - 1].add(j))}` },
                        description() {
                            if (shiftDown) {
                                return `Idk what to tell you lmao`
                            }
                            return player.i.upg_disp[i - 1][j - 1]
                        },
                        cost() { 
                            if (i === 1) {
                                return get_infl_upg_cost(0, player.i.upgrade_count[0].add(j).sub(1))
                            } else {
                                return get_infl_upg_cost(this.layer_num(), player.i.upgrade_count[i - 1].add(j).sub(1))
                            }
                        },
                        unlocked() { return player.i.highest_layer.add(1).gte(i) },
                        currencyDisplayName() { return get_infl_name(this.layer_num()) },
                        currencyInternalName() { return i - 1; },
                        currencyLocation() {
                            return player.i.resources
                        },
                        canAfford() {
                            if (!player.i.highest_layer.add(1).gte(i)) {
                                return false
                            }
                            if (i === 1) {
                                return Decimal.gte(player.i.resources[0], this.cost())
                            } else {
                                return Decimal.gte(player.i.resources[i - 1], this.cost())
                            }
                        },
                        pay() {
                            player.i.resources[i - 1] = Decimal.sub(player.i.resources[i - 1], this.cost())
                            // skip forward if you can do that ig
                            player.i.upgrade_count[i - 1] = player.i.upgrade_count[i - 1].add(j)

                            reset_upg_descs(i - 1)
                        },
                        style() {
                            const obj = {}
                            obj["background-color"] = this.canAfford()
                                ? tmp.i.layer_colors[i - 1].canBuy
                                : tmp.i.layer_colors[i - 1].cannotBuy
                            obj["color"] = tmp.i.layer_colors[i - 1].text
                            obj["width"] = "100px"
                            obj["min-height"] = "100px"
                            obj["font-size"] = "9px"

                            return obj
                        }
                    }
                }
            }
            return obj;
        })(),
        201: {
            title: "(u1) The 5th one *still* doesn't exist",
            description: "Highest layer is increased by 25&times;.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [211, 212, 213],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        211: {
            title: "(u2-1) [TODO: name]",
            description: "Needs u1<br><b>Disables u2-2 and u2-3</b><br><br>All resources are increased by 10&times;.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 201) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
                    && !hasUpgrade('i', 212)
                    && !hasUpgrade('i', 213)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [221],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        212: {
            title: "(u2-2) [TODO: name]",
            description: "Needs u1<br><b>Disables u2-1 and u2-3</b><br><br>Add 4 free levels to all IL Buyable 1s.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 201) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
                    && !hasUpgrade('i', 211)
                    && !hasUpgrade('i', 213)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [222],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        213: {
            title: "(u2-3) [TODO: name]",
            description: "Needs u1<br><b>Disables u2-1 and u2-2</b><br><br>Alpha is increased by 10,000&times;.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 201) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
                    && !hasUpgrade('i', 211)
                    && !hasUpgrade('i', 212)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [223],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        221: {
            title: "(u3-1) [TODO: name]",
            description: "Needs u2-1<br><br>All resources are increased by 20&times;.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 211) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [231],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        222: {
            title: "(u3-2) [TODO: name]",
            description: "Needs u2-2<br><br>Add 2 free levels to all IL Buyable 2s.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 212) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [232],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        223: {
            title: "(u3-3) [TODO: name]",
            description: "Needs u2-3<br><br>Alpha is increased by 100,000&times;, Highest Layer is increased by 15&times;.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 213) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [233],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        231: {
            title: "(u4-1) [TODO: name]",
            description: "Needs u3-1<br><br>All resources are increased based on highest Alpha.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 221) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            effect() { 
                let ret = player.i.resources[0].max(10).log10().div(100).add(1).pow(1.5)
                return ret;
            },
            effectDisplay() { return `&times;${format(this.effect(), 2)}` },
            branches: [241],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        232: {
            title: "(u4-2) [TODO: name]",
            description: "Needs u3-2<br><br>Add 1 free levels to all IL Buyable 3s.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 222) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [241],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        233: {
            title: "(u4-3) [TODO: name]",
            description: "Needs u3-3<br><br>Alpha is increased by 1,000,000&times;, Highest Layer is increased by 60&times;.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 223) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [241],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        241: {
            title: "(u5) [TODO: name]",
            description: "Needs u4-1, u4-2, or u4-3<br><br>IL Upgrades scale 5% slower.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return (hasUpgrade('i', 231) || hasUpgrade('i', 232) || hasUpgrade('i', 233)) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [251, 252],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        251: {
            title: "(u6-1) [TODO: name]",
            description: "Needs u5<br><b>Disables u6-2</b><br><br>IL Upgrades scale 5% slower.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 241) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
                    && !hasUpgrade('i', 252)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [261, 262],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        252: {
            title: "(u6-2) [TODO: name]",
            description: "Needs u5<br><b>Disables u6-1</b><br><br>IL Buyables scale 5% slower.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 241) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
                    && !hasUpgrade('i', 251)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [263, 264],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        261: {
            title: "(u7-1-1) [TODO: name]",
            description: "Needs u6-1<br><br>Unlock Inf-Layers Challenge 1. (No Buyables)",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 251) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        262: {
            title: "(u7-1-2) [TODO: name]",
            description: "Needs u6-1<br><br>IL Upgrades are 5% more effective.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 251) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [271],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        263: {
            title: "(u7-2-1) [TODO: name]",
            description: "Needs u6-2<br><br>IL Buyables are 5% more effective.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 252) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [272],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        264: {
            title: "(u7-2-2) [TODO: name]",
            description: "Needs u6-2<br><br>Unlock Inf-Layers Challenge 2. (No Upgrades)",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 252) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        271: {
            title: "(u8-1) [TODO: name]",
            description: "Needs u7-1-2<br><br>IL Buyables in a layer generate free levels to the previous IL Buyable. (Roughly +15% per OoM of time.)",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 262) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            effect() { 
                let ret = player.i.timeInMP.lte(1) ? D(0) : player.i.timeInMP.log10().mul(0.15)
                return ret;
            },
            effectDisplay() { return `${format(this.effect().mul(100), 2)}%` },
            branches: [],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        272: {
            title: "(u8-2) [TODO: name]",
            description: "Needs u7-2-1<br><br>Every 100 upgrades in a layer increases that layer's upgrade effectiveness by +1%.",
            cost: new Decimal(1),
            unlocked() { return true },
            currencyDisplayName: 'Layer Points',
            canAfford() {
                return hasUpgrade('i', 263) && Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used).gte(this.cost)
            },
            pay() {
                player.i.layer_points_used = Decimal.add(player.i.layer_points_used, this.cost)
            },
            branches: [],
            style: {
                "min-width": "135px",
                "min-height": "135px",
                "margin": "5px",
            }
        },
        // rebirth 10 upgrades 600+
        601: {
            title: "Alternate Infinity",
            description: "Alternate Prestige is raised based on best Alpha.",
            cost: new Decimal(1e10),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max(10).log10().mul(10).sqrt()
                return ret;
            },
            effectDisplay() { return `^${format(this.effect(), 3)}` },
        },
        602: {
            title: "Alt. Infgeneration",
            description: "Alternate Prestige is generated exponentially.",
            cost: new Decimal(1e25),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            }
        },
        603: {
            title: "Alpha Luck",
            description: "Luck Essence is multiplied by Best Alpha.",
            cost: new Decimal(1e100),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max(1e10).log10().div(10)
                return ret;
            },
            effectDisplay() { return `&times;${format(this.effect(), 2)}` },
        },
        604: {
            title: "Dimensional Infinite",
            description: "Alternate Dimension multipliers are increased by Best Alpha.",
            cost: new Decimal(Number.MAX_VALUE),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max(2).log2().sqrt().pow_base(2)
                return ret;
            },
            effectDisplay() { return `&times;${format(this.effect(), 2)}` },
        },
        605: {
            title: "Infinite Prestige",
            description: "Prestige Points are increased based on best Alpha.",
            cost: new Decimal('e1000'),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max(10).log10().log10().add(1).root(4)
                return ret;
            },
            effectDisplay() { return `to 2nd exponent: &times;${format(this.effect(), 2)}` },
        },
        611: {
            title: "Infinite Score",
            description: "Bonus Score is raised based on best Alpha.",
            cost: new Decimal('ee4'),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max(1e100).log10().log10().div(2)
                return ret;
            },
            effectDisplay() { return `^${format(this.effect(), 3)}` },
        },
        612: {
            title: "(unimp.) I Can't Keep Doing This",
            description: "Tetrs scale slower based on best Alpha.",
            cost: new Decimal('ee5'),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max('ee4').log10().log10().log2().sub(2).mul(0.1).add(1)
                return ret;
            },
            effectDisplay() { return `/${format(this.effect(), 3)}` },
        },
        613: {
            title: "(unimp.) Tier layers i guess",
            description: "Tier scaling is weaker based on best Alpha.",
            cost: new Decimal('ee6'),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max(1e100).log10().log10().add(2).log2().sub(2).mul(0.1).add(1)
                return ret;
            },
            effectDisplay() { return `/${format(this.effect(), 3)}` },
        },
        614: {
            title: "(unimp.) Pets like eating alpha particles i guess",
            description: "Pet gain is raised based on best Alpha.",
            cost: new Decimal('ee9'),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max(1e10).log10().log10().sqrt()
                return ret;
            },
            effectDisplay() { return `^${format(this.effect(), 3)}` },
        },
        615: {
            title: "(unimp.) How did you make this",
            description: "Quaternions are increased based on best Alpha.",
            cost: new Decimal('ee15'),
            unlocked() { return hasMilestone('r', 9) },
            currencyDisplayName: 'Alpha',
            canAfford() {
                return Decimal.gte(player.i.resources[0], this.cost)
            },
            pay() {
                player.i.resources[0] = Decimal.sub(player.i.resources[0], this.cost)
            },
            effect() { 
                let ret = player.i.best.max(10).log10().log10().add(4).root(8)
                return ret;
            },
            effectDisplay() { return `to 2nd exponent: &times;${format(this.effect(), 3)}` },
        },
        // other upgs that boost it
        701: {
            title: "Point Alpha Synergy",
            description: "Alpha is multiplied by Points.",
            cost: new Decimal('eee20'),
            unlocked() { return true },
            currencyInternalName() { return "points"; },
            currencyLocation() {
                return player
            },
            currencyDisplayName: 'Points',
            canAfford() {
                return Decimal.gte(player.points, this.cost)
            },
            effect() { 
                let ret = player.points.max('eee10').log10().log10().div(10).root(6)
                return ret;
            },
            effectDisplay() { return `&times;${format(this.effect(), 3)}` },
        },
        702: {
            title: "Buyable to Buyable",
            description: "All IL Buyables are boosted by Prestige Points.",
            cost: new Decimal('eee24'),
            unlocked() { return true },
            currencyInternalName() { return "points"; },
            currencyLocation() {
                return player.p
            },
            currencyDisplayName: 'Prestige Points',
            canAfford() {
                return Decimal.gte(player.p.points, this.cost)
            },
            effect() { 
                let ret = player.p.points.max('eee12').log10().log10().log10().div(12).log2().pow(2).mul(4).div(100).add(1)
                return ret;
            },
            effectDisplay() { return `+${format(this.effect().sub(1).mul(100), 3)}%` },
        },
        703: {
            title: "This does not foreshadow anything",
            description: "Highest layer is multiplied by Quaternions.",
            cost: new Decimal('eee27'),
            unlocked() { return true },
            currencyInternalName() { return "points"; },
            currencyLocation() {
                return player.q
            },
            currencyDisplayName: 'Quaternions',
            canAfford() {
                return Decimal.gte(player.q.points, this.cost)
            },
            effect() { 
                let ret = player.q.points.max('eee21').log10().log10().log10().sub(21).div(6).add(1).pow(6)
                return ret;
            },
            effectDisplay() { return `&times;${format(this.effect(), 3)}` },
        },
        704: {
            title: "Idk??",
            description: "All layers are boosted by Machine 3's multiplier.",
            cost: new Decimal(7),
            unlocked() { return true },
            currencyInternalName() { return "totalScore3"; },
            currencyLocation() {
                return player.l
            },
            currencyDisplayName: 'Machine 3 Boost',
            canAfford() {
                return Decimal.gte(player.l.totalScore3, this.cost)
            },
            pay() {
                return
            },
            effect() { 
                let ret = player.l.totalScore3.sub(1).exp()
                return ret;
            },
            effectDisplay() { return `&times;${format(this.effect(), 3)}` },
        },
    },
    clickables: {
        ...(() => {
            const obj = {}
            for (let i = 0; i < LAYERS_AVAIL; i++) {
                obj[(i * 10) + 11] = {
                    title() { return `Reset for ${get_infl_name(get_layer_num_from_index(i+1))}` } ,
                    layer_num() {
                        return get_layer_num_from_index(i)
                    },
                    display() {
                        let automation_offset = 0
                        if (hasMilestone('i', 1)) { automation_offset++ }
                        if (hasMilestone('i', 3)) { automation_offset++ }

                        let txt = `You will gain ${format(tmp.i.resource_gain[i+1])} ${get_infl_name(get_layer_num_from_index(i+1))} on reset.`
                        if (i >= (2 - automation_offset)) {
                            txt += `<br><br>You will also unlock auto-generation for ${get_infl_name(this.layer_num().sub(1 - automation_offset))}.`
                        }
                        if (i >= (2 - automation_offset)) {
                            txt += `<br>You will also unlock upgrade and buyable automation for ${get_infl_name(this.layer_num().sub(2 - automation_offset))}.`
                        }

                        if (this.layer_num().add(1).eq(6)) {
                            txt += `<br><b>You will also unlock Meta-Prestige.</b>`
                        }
                        if (i === LAYERS_AVAIL - 1) {
                            txt += `<br>You will also compress ${get_infl_name(this.layer_num().sub(LAYERS_AVAIL - 2))}.`
                        }
                        txt += `<br><br>Next at ${format(tmp.i.resource_next[i])} ${get_infl_name(this.layer_num())}.`
                        return txt
                    },
                    canClick() {
                        return tmp.i.resource_gain[i+1].gte(1)
                    },
                    onClick() {
                        if (this.layer_num().eq(player.i.highest_layer)) {
                            player.i.highest_layer = player.i.highest_layer.add(1)
                        }
                        
                        for (let j = i; j >= 0; j--) {
                            player.i.resources[j] = D(0)
                            player.i.upgrade_count[j] = D(0)
                            player.i.buyables[11 + (j * 10)] = D(0)
                            player.i.buyables[12 + (j * 10)] = D(0)
                            player.i.buyables[13 + (j * 10)] = D(0)
                            tmp.i.resource_gain[j] = D(0)
                            // no idea how to fix so i'll just stun this for one frame to let tmp to update
                            player.i.stun = 1
                        }

                        if (i === LAYERS_AVAIL - 1) {
                            player.i.resources[i] = tmp.i.resource_gain[i+1]
                        } else {
                            player.i.resources[i + 1] = Decimal.add(player.i.resources[i + 1], tmp.i.resource_gain[i+1])
                        }

                        for (let index = 0; index < LAYERS_AVAIL; index++) {
                            reset_upg_descs(index)
                        }
                    },
                    unlocked() {
                        return player.i.highest_layer.gte(i)
                    },
                    style() {
                        const obj = {}
                        obj["width"] = `200px`
                        obj["height"] = `150px`
                        obj["background-color"] = tmp.i.resource_gain[i + 1].gte(1)
                            ? tmp.i.layer_colors[i + 1].canBuy
                            : tmp.i.layer_colors[i + 1].cannotBuy
                        obj["color"] = tmp.i.layer_colors[i + 1].text
                        return obj
                    }
                }
            }
            return obj;
        })(),
        201: {
            title() { return `Reset for Meta-Prestige` } ,
            display() {
                let txt = `You will gain ${format(tmp.i.meta_prest_gain, 2)} Meta-Prestige on reset.`
                txt += `<br><br>Your estimated progress to the next layer: ${format(tmp.i.estimated_partial_layer_from_highest.mod(1).mul(100), 2)}%`
                if (tmp.i.estimated_partial_layer_from_highest.lt(6)) {
                    txt += `<br>You need ${format(Decimal.sub(6, tmp.i.estimated_partial_layer_from_highest), 3)} more layers in order to gain Meta-Prestige`
                } else {
                    txt += `<br>Next Meta-Prestige Point at ${format(tmp.i.meta_prest_next.sub(1e-7).mod(1).mul(100), 2)}%`
                }
                return txt
            },
            canClick() {
                return tmp.i.meta_prest_gain.gte(1)
            },
            onClick() {
                tmp.i.do_meta_prest_reset()
            },
            unlocked() {
                return true
            },
            style() {
                const obj = {}
                obj["width"] = `200px`
                obj["height"] = `150px`
                return obj
            }
        },
        301: {
            title: "Respec Tree Upgrades",
            display() {
                return `Do a Meta-Prestige reset for no reward, and reset your upgrades.`
            },
            canClick() {
                return true
            },
            onClick() {
                const SAFE_UPGRADES = [601, 602, 603, 604, 605, 611, 612, 613, 614, 615, 701, 702, 703, 704]

                player.i.upgrades = player.i.upgrades.filter((value) => { return SAFE_UPGRADES.includes(value) });
                player.i.layer_points_used = D(0)
                tmp.i.do_meta_prest_reset()
            }
        },
    },
    milestones: {
        0: {
            requirementDescription: "1 Total MP",
            effectDescription: "You can buy-max all IL buyables.",
            done() { return player.i.total_meta_prest.gte(1) }
        },
        1: {
            requirementDescription: "3 Total MP",
            effectDescription: "IL Automation happens 1 layer earlier.",
            done() { return player.i.total_meta_prest.gte(3) },
        },
        2: {
            requirementDescription: "10 Total MP",
            effectDescription: "Unlock MP Buyables.",
            done() { return player.i.total_meta_prest.gte(10) },
            unlocked() { return hasMilestone('i', 1) }
        },
        3: {
            requirementDescription: "10.000 B Total MP",
            effectDescription: "IL Automation happens 1 layer earlier.",
            done() { return player.i.total_meta_prest.gte(1e10) },
            unlocked() { return hasMilestone('i', 2) }
        },
    },
    challenges: {
        11: {
            unlocked() {
                let i = false
                if (hasUpgrade('i', 261)) { i = true }
                if (inChallenge('i', 11) || challengeCompletions('i', 11).gt(0)) { i = true }
                return i
            },
            name() { return `No Buyables (${format(challengeCompletions('i', 11), 0)})`},
            challengeDescription: "All IL Buyables are disabled.",
            rewardEffect() {
                return challengeCompletions('i', 11).mul(0.05).add(1)
            },
            rewardDescription() {
                return `All IL Buyables are +${format(this.rewardEffect(), 1)}% more effective.`
            },
            goal() {
                return challengeCompletions('i', 11).mul(2).add(4)
            },
            goalDescription() {
                return `Reach ${get_infl_name(tmp.i.challenges[11].goal)} (Layer #${format(tmp.i.challenges[11].goal)}).`
            },
            canComplete() { return player.i.highest_layer.gte(tmp.i.challenges[11].goal) },
            onEnter() {
                tmp.i.do_meta_prest_reset()
            },
            onExit() {
                tmp.i.do_meta_prest_reset()
            },
            getDepths() {
                let i = inChallenge('i', 11, true) ? D(1) : D(0)

                return i
            },
            completionLimit() {
                return D(Infinity)
            }
        },
        12: {
            unlocked() {
                let i = false
                if (hasUpgrade('i', 264)) { i = true }
                if (inChallenge('i', 12) || challengeCompletions('i', 12).gt(0)) { i = true }
                return i
            },
            name() { return `No Upgrades (${format(challengeCompletions('i', 12), 0)})`},
            challengeDescription: "All IL Upgrades are disabled, except for ones that unlock Buyables.",
            rewardEffect() {
                return challengeCompletions('i', 12).mul(0.05).add(1)
            },
            rewardDescription() {
                return `All IL Upgrades are +${format(this.rewardEffect(), 1)}% more effective.`
            },
            goal() {
                return challengeCompletions('i', 12).mul(2).add(4)
            },
            goalDescription() {
                return `Reach ${get_infl_name(tmp.i.challenges[12].goal)} (Layer #${format(tmp.i.challenges[12].goal)}).`
            },
            canComplete() { return player.i.highest_layer.gte(tmp.i.challenges[12].goal) },
            onEnter() {
                tmp.i.do_meta_prest_reset()
            },
            onExit() {
                tmp.i.do_meta_prest_reset()
            },
            getDepths() {
                let i = inChallenge('i', 12, true) ? D(1) : D(0)

                return i
            },
            completionLimit() {
                return D(Infinity)
            }
        },
    },
    tabFormat: {
        "Main": {
            content: [
                ["column", 
                    [
                        ...(() => {
                            const arr = []
                            for (let i = 0; i < LAYERS_AVAIL; i++) {
                                arr.push(
                                    ["row", 
                                        [
                                            ["column", 
                                                [
                                                    ["display-text",
                                                    function() { 
                                                        if (player.i.highest_layer.lt(i)) { return `` }
                                                        let eff_layer_num = get_layer_num_from_index(i)
                                                        let boost_txt = i === 0
                                                            ? `<br>Boosting points by &times;${format(tmp.i.resource_eff[i], 3)} to 2nd exponent`
                                                            : i === 1
                                                                ? `<br>Boosting previous layers by &times;${format(tmp.i.resource_eff[i], 1)}`
                                                                : `<br>Boosting previous layers by &times;${format(tmp.i.resource_eff[i], 1)}`
                                                        return `<h2 style="color: ${tmp.i.layer_colors[i].main}; text-shadow: ${tmp.i.layer_colors[i].main} 0px 0px 10px;">${format(player.i.resources[i])}</h2> ${get_infl_name(eff_layer_num)}<br>(+${format(tmp.i.resource_gain[i], 1)}${i === 0 || false ? '/s' : ''})${boost_txt}` }],
                                                    "blank",
                                                    ["clickables", [i + 1]],
                                                ]
                                            ],
                                            "blank",
                                            ["column", 
                                                [
                                                    ["buyables", [i + 1]],
                                                    ["upgrades", [i + 1]]
                                                ]
                                            ]
                                        ]
                                    ]
                                )
                            }

                            // console.log(arr)
                            return arr
                        })()
                    ]
                ]
            ],
            unlocked(){
                return true
            },
        },
        "Meta-Prestige": {
            content: [
                ["display-text",
                function() { return `You have <h2 style="color: #fff; text-shadow: #fff 0px 0px 10px;">${format(player.i.meta_prest)}</h2> Meta Prestige.` }],
                "blank",
                ["display-text",
                function() { return `Meta-Prestige resets will reset all prior Infinite Layers progress.` }],
                "blank",
                ["display-text",
                function() { return `Every layer past Zeta (Layer #6) will boost MP gain by &times;(Layer# - 6). This is continuous, meaning the higher your highest resource is, the more you gain.<br><br>You are at ${get_infl_name(player.i.highest_layer)}, boosting MP gain by &times;${format(player.i.highest_layer.sub(5).max(0).factorial())}. (Next (${get_infl_name(player.i.highest_layer.add(1))}): &times;${format(player.i.highest_layer.sub(4).max(0).factorial())})` }],
                "blank",
                ["clickables", [20]],
                "blank",
                ["microtabs", "MetaPrestigeStuff"],
            ],
            unlocked(){
                return player.i.highest_layer.gte(6) || player.i.total_meta_prest.gt(0)
            },
        },
        "External Upgrades": {
            content: [
                ["upgrades", [70, 71]],
                "blank",
                ["display-text",
                function() { return hasMilestone('r', 9) ? `Upgrades unlocked via Rebirth 10:` : '' }],
                "blank",
                ["upgrades", [60, 61]],
            ],
            unlocked(){
                return hasMilestone('r', 9)
            },
        },
    },
    microtabs: {
        "MetaPrestigeStuff": {
            "Milestones": {
                content: [
                    ["milestones", [3, 2, 1, 0]],
                ],
            },
            "Upgrade Tree": {
                content: [
                    ["display-text",
                    function() { return `"Highest Layer" is defined as the highest layer you have at least 1 of the resource in, (i.e., the very bottom of the Main tab.)<br><br>In this case, your current highest layer is ${get_infl_name(player.i.highest_layer)} (Layer #${format(player.i.highest_layer.add(1))}).` }],
                    ["display-text",
                    function() { return `Your best highest layer is ${get_infl_name(player.i.best_lp_highest_layer)} (Layer #${format(player.i.best_lp_highest_layer.add(1))}).` }],
                    "blank",
                    ["display-text",
                    function() { return `You have <h2 style="color: #fff; text-shadow: #fff 0px 0px 10px;">${format(Decimal.sub(tmp.i.layer_point_gain, player.i.layer_points_used))} / ${format(tmp.i.layer_point_gain)}</h2> Layer Points, boosting all IL resources by &times;${format(tmp.i.layer_point_eff, 2)}.` }],
                    ["display-text",
                    function() { return `You will gain 1 Layer Point every layer you get above Eta (Layer #7). `}],
                    ["display-text",
                    function() { 
                        let thingy = player.i.total_meta_prest.max(1)
                        let thingy2 = D(4)
                        let scal_start = D(4)
                        let growth = D(4).log10()
                        let scal_pow = D(2).log10()
                        
                        thingy = thingy.log(4).floor()
                        if (thingy.gte(4)) {

                            let a = scal_pow.div(2)
                            let b = scal_start.mul(-2).add(1).div(2).mul(scal_pow).add(growth)
                            let c = scal_start.pow(2).sub(scal_start).div(2).mul(scal_pow)
                            thingy = invQuad(player.i.total_meta_prest.log10(), a, b, c).floor()
                        }

                        if (thingy.gte(4)) {
                            thingy2 = D(4).mul(D(2).pow(thingy.sub(3)))
                            let a = scal_pow.div(2)
                            let b = scal_start.mul(-2).add(1).div(2).mul(scal_pow).add(growth)
                            let c = scal_start.pow(2).sub(scal_start).div(2).mul(scal_pow)
                            thingy = thingy.add(1)
                            thingy = a.mul(thingy.pow(2)).add(b.mul(thingy)).add(c).pow10()
                        } else {
                            thingy = thingy.add(1).pow_base(4)
                        }

                        return `You will gain 1 Layer Point every ${format(thingy2)}&times; of your total Meta-Prestige. (Next at ${format(player.i.total_meta_prest)}/${format(thingy)} MP)<br><span style="font-size: 12px;">The MP -> LP gain will need 2&times; more per LP after gaining 4 from it.</span>` }],
                    "blank",
                    ["display-text",
                    function() { return `A tip for builds: Upgrades are good for initial progress as they grow relatively quickly early on, but their growth doesn't accelerate that fast.<br>Buyables on the other hand are slow to start but due to their stacking nature, they grow quickly and faster than upgrades.<br>Depending on the situation, you should prioritize one over the other.` }],
                    "blank",
                    ["display-text",
                    function() { 
                        let txt = `Currently, your Alpha multipliers are of the following (after powers to Alpha):`
                        txt += `<br>Upgrades: &times;${format(tmp.i.alpha_mult.upg, 2)}`
                        txt += `<br>Buyables: &times;${format(tmp.i.alpha_mult.buy, 2)}`
                        txt += `<br>Layers: &times;${format(tmp.i.alpha_mult.layer, 2)}`
                        txt += `<br>Other: &times;${format(tmp.i.alpha_mult.other, 2)}`
                        return txt 
                    }],
                    "blank",
                    ["clickables", [30]],
                    "blank",
                    ["upgrades", [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40]],
                ]
            },
            "Buyables": {
                content: [
                    ["buyables", [20]]
                ],
                unlocked() {
                    return hasMilestone('i', 2)
                }
            },
            "Challenges": {
                content: [
                    ["display-text",
                    function() { return `Entering or exiting a challenge will do a Meta-Prestige reset.` }],
                    "blank",
                    ["display-text",
                    function() { return `Outside multipliers to the highest layer are disabled in challenges!<br>Highest Layer boost: &times;${format(tmp.i.highest_layer_boost, 2)} (/${format(tmp.i.highest_layer_boost_challenge_lost, 2)} in challenge)` }],
                    "blank",
                    ["challenges", [1]]
                ],
                unlocked() {
                    return true
                }
            }
        },
    },
})