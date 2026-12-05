"use strict";

const LAYERS_AVAIL = 8
const LAYER_NAMES = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "iota", "kappa", "lambda", "mu", "nu", "xi", "omicron", "pi", "rho", "sigma", "tau", "upsilon", "phi", "chi", "psi", "omega"]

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

function reward_eff(upg_count, set, layer_num) {
    let prev_layer_amt = D(0)
    if (layer_num.eq(0)) {
        prev_layer_amt = player.i.resources[0]
    } else {
        // at 6:
            // layer_num = 6 (index 4), prev = 3
            // layer_num = 5 (index 3), prev = 2
            // layer_num = 4 (index 2), prev = 1
            // layer_num = 3 (index 1), prev = 0
        // at 7:
            // layer_num = 7 (index 4), prev = 3
            // layer_num = 6 (index 3), prev = 2
            // layer_num = 5 (index 2), prev = 1
            // layer_num = 4 (index 1), prev = 0
        if (player.i.highest_layer.gte(5)) {
            if (player.i.highest_layer.eq(layer_num)) {
                prev_layer_amt = player.i.resources[3]
            }
            if (player.i.highest_layer.sub(1).eq(layer_num)) {
                prev_layer_amt = player.i.resources[2]
            }
            if (player.i.highest_layer.sub(2).eq(layer_num)) {
                prev_layer_amt = player.i.resources[1]
            }
            if (player.i.highest_layer.sub(3).eq(layer_num)) {
                // use the formula for prestige layer resources
                // l_2 = l_1.div(1e20 ^ (1.1 ^ layer#)).root(4 * 1.1 ^ layer#)
                prev_layer_amt = player.i.resources[1].pow(
                    tmp.i.layer_scaling.root.mul(player.i.highest_layer.sub(1).pow_base(tmp.i.layer_scaling.root_scale))
                ).mul(
                    tmp.i.layer_scaling.req.pow(player.i.highest_layer.sub(1).pow_base(tmp.i.layer_scaling.req_scale))
                )
            }
        } else {
            prev_layer_amt = player.i.resources[layer_num.sub(1).max(0).toNumber()]
        }
    }

    let curr_layer_amt = D(0)
    if (layer_num.eq(0)) {
        curr_layer_amt = player.i.resources[0]
    } else {
        if (player.i.highest_layer.gte(5)) {
            if (player.i.highest_layer.eq(layer_num)) {
                curr_layer_amt = player.i.resources[4]
            }
            if (player.i.highest_layer.sub(1).eq(layer_num)) {
                curr_layer_amt = player.i.resources[3]
            }
            if (player.i.highest_layer.sub(2).eq(layer_num)) {
                curr_layer_amt = player.i.resources[2]
            }
            if (player.i.highest_layer.sub(3).eq(layer_num)) {
                curr_layer_amt = player.i.resources[1]
            }
        } else {
            curr_layer_amt = player.i.resources[layer_num.toNumber()]
        }
    }
    
    const reward_list = reward_count(upg_count, set)

    for (let reward in reward_list) {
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
                reward_list[reward] = reward_list[reward].pow_base(Decimal.pow(2, layer_num.add(1)))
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

function next_upg_disp(upg_count, set, layer_num) {
    // todo: optimize this somehow
    // or make this a data thingy in layer i
    // idk
    const curr_count = reward_count(upg_count, set)
    const next_count = reward_count(upg_count.add(1), set)
    const diff_count = {}
    for (let reward in curr_count) {
        diff_count[reward] = next_count[reward].sub(curr_count[reward])
    }

    const curr_effs = reward_eff(upg_count, set, layer_num)
    const next_effs = reward_eff(upg_count.add(1), set, layer_num)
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
                throw new Error(`invalid reward in next_upg_disp (${upg_count}, ${set}, ${layer_num})`)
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
                    throw new Error(`invalid reward in next_upg_disp (${upg_count}, ${set}, ${layer_num})`)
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
        let str = next_upg_disp(player.i.upgrade_count[index].add(index_2), "set1", layer_num)

        player.i.upg_disp[index][index_2] = str
    }
}

function get_infl_upg_cost(layer, num) {
    let cost = Decimal.add(layer, 1).mul(0.05).add(1).pow(num.pow(2)).mul(Decimal.add(layer, 2).pow(num)).mul(10);
    return cost
}

function get_infl_upg_target(layer, resource) {
    if (Decimal.lt(resource, 10)) {
        return D(0)
    }

    let a = Decimal.add(layer, 1).mul(0.05).add(1).log10()
    let b = Decimal.add(layer, 2).log10()
    let c = D(10).log10()
    let target = resource.log10().sub(c).mul(a).mul(4).add(b.pow(2)).sqrt().sub(b).div(a).div(2);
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
            unlocked: true,
            highest_layer: D(0),
            // store the first and then the last 7 layers
            resources: [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
            prev_upg_count: [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
            upgrade_count: [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)],
            upg_disp: [[], [], [], [], [], [], [], []],
            upg_disp_cooldowns: [0, 0, 0, 0, 0, 0, 0, 0],
            stun: 0,
            meta_prest: D(0)
            /*
            outside-upgs from rebirth 10
                1e10 Alpha: Alternate Prestige is raised based on best Alpha.
                    > ^ alpha.max(10).log10().mul(10).sqrt()
                1e25 Alpha: Alternate Prestige is generated exponentially.
                1e100 Alpha: Luck Essence is multiplied by Best Alpha.
                    > x alpha.max(1e10).log10().div(10)
                1e308 Alpha: Alternate Dimension multipliers are increased by Best Alpha.
                    > x alpha.max(2).log2().sqrt().pow_base(2)
                1e1,000 Alpha: Prestige Points are increased based on best Alpha.
                    > to 2nd exponent: x alpha.max(10).log10().log10().add(1).root(4)
                e10,000 Alpha: Bonus Score is raised based on best Alpha.
                    > ^ alpha.max(1e100).log10().log10().div(2)
                
                ee100.000 Qi Points: Alpha is multiplied by Points.
                    > x points.max('eee10').log10().log10().div(10).root(5)
                ee1.000 Sp Prestige Points: All IL Buyables are boosted by Prestige Points.
                    > + prestige.max('eee12').log10().log10().log10().div(12).log2().pow(2).mul(4) %
                ee1.000 Oc Quaternions: The final layer is multiplied by Quaternions.
                    > x quat.max('eee21').log10().log10().log10().sub(21).div(6).add(1).pow(6)
                x7.5 Machine 3 Boost: All resources are boosted by Machine 3's multiplier.
                    > x m3boost
                
            milestones
                1 MP: You can buy-max all buyables
                10 MP: Automation happens 1 layer earlier
                1,000 MP: Automation happens 1 layer earlier (including auto-generation for the next layer)
                1,000,000 MP: Unlock 
            challenges
                x = completions

                ILC1
                    - Restriction(s):
                        All Buyables' effects are disabled
                    - Goal: Reach Layer (4 + 2x)
                    - Reward: All Buyables are +5% more effective
                ILC2
                    - Restriction(s):
                        All Upgrades' effects are disabled aside from unlocks
                    - Goal: Reach Layer (4 + 2x)
                    - Reward: All Upgrades are +5% more effective
                ILC3
                    - Restriction(s):
                        Alpha is reduced by ^0.5
                    - Goal: Reach Layer (6 + 2x)
                    - Reward: Alpha is boosted by +^0.02
                ILC4
                    - Restriction(s):
                        All resources are reduced by ^0.75
                    - Goal: Reach Layer (5 + 2x)
                    - Reward: All resources are boosted by +^0.01
                ILC5
                    - Restriction(s):
                        All layers scale harsher (1e20/1.1 req, 4/1.1 root -> 1e25/1.25 req, 5/1.2 root)
                    - Goal: Reach Layer (4 + x)
                    - Reward: All Beta and above resource effects are increased by +^0.05
                ILC6
                    - Restriction(s):
                        All layers ahead do not boost the previous
                        Layer scaling is modified (4/1.1 root -> 2/1.2 root) 
                    - Goal: Reach Layer (4 + 2x)
                    - Reward: All layers have an additional boost toward the next layer
                        > resource.max(10).log10().root(2).sub(1).div(3 + layer#).pow10().pow(x)
                ILC7
                    - Restriction(s):
                        Buyables and Upgrades are only 25% as effective
                        However, every layer above Alpha multiplies all previous layers by 10x
                    - Goal: Reach Layer (6 + x)
                    - Reward: All layer requirements are reduced by ^0.9
            upgrades
                LP = layer points
                Every 1 LP needs 2x more MP starting from 1
                Gain 1 LP per layer after Eta (Layer 7)
                auto LP is gained

                Every LP gained boosts each layer by +1x

                101: 1 LP: Highest layer is increased by 5x
                    disables 121, 131 | 101 -> 111: 1 LP: All resources are increased by 3x
                        111 -> 112: 1 LP: All resources are increased by 5x
                        112 -> 113: 1 LP: All resources are increased by highest Alpha [formula: x alpha.max(10).log10().div(100).add(1)]
                    disables 111, 131 | 101 -> 121: 1 LP: Add 2 free levels to all IL Buyable 1s
                        121 -> 122: 1 LP: Add 2 free levels to all IL Buyable 2s
                        122 -> 123: 1 LP: Add 2 free levels to all IL Buyable 3s
                    disables 111, 121 | 101 -> 131: 1 LP: Alpha is increased by 10x
                        131 -> 132: 1 LP: Alpha is increased by 10x, Highest Layer is increased by 3x
                        132 -> 133: 1 LP: Alpha is increased by 25x, Highest Layer is increased by 5x
                            
                113 OR 123 OR 133 -> 201: 1 LP: All Upgrades scale 5% slower

                    disables 221 | 201 -> 211: 1 LP: All Upgrades scale 5% slower
                        211 -> 212: 1 LP: Inf-Layers Challenge 1
                        211 -> 213: 1 LP: Upgrades are 5% more effective
                        213 -> 214: 1 LP: all IL Buyables generate the previous for reduced effect (+amt * 2^base_amt to previous/s, +log10(max(accu, 1)) to free levels)
                    disables 211 | 201 -> 221: 1 LP: All IL Buyables scale 5% slower
                        221 -> 222: 1 LP: Inf-Layers Challenge 2
                        221 -> 223: 1 LP: all IL Buyables are 5% more effective
                        223 -> 224: 1 LP: Every 40 upgrades increase upgrade effectiveness by +1%

                214 OR 224 -> 301: 2 LP: Inf-Layers Challenge 3
                    (301 and ILC3x3) -> 311: 5 LP: Inf-Layers Challenge 6
                    311 -> 321: Req 5 LP: [PERMANENT] Unlock IL all IL Buyable 4s
                        > Layer# boosts themselves and the previous layer
                        > effect: bought.add(1).pow(layer#.max(0).add(1).log10().add(1).sqrt())
                        > cost: 1e100 * 1e10^x * 1e2^x^2
                        >      x1e10/L x1e2/L   x1e1/L
                214 OR 224 -> 302: 2 LP: Inf-Layers Challenge 4
                    (302 and ILC4x3) -> 312: 5 LP: Inf-Layers Challenge 7
                    312 -> 322: Req 5 LP: [PERMANENT] IL all IL Buyables sboost the previous layers at a reduced rate (^0.50 for all IL Buyables)

                (301 AND ILC3x1) OR (302 AND ILC4x1)-> 401: 1 LP: All resources are increased by ^1.01
                401 -> 411: 1 LP: All resources are increased by 10x
                401 -> 412: 5 LP: All resources are increased by ^1.05
                401 -> 413: 1 LP: All resources are increased by 10x
                
                411 OR 412 OR 413 -> 501: 3 LP: Inf-Layers Challenge 5

                501 -> 511: 1 LP: Total ILC Completions boost the highest layer by 1.4x per completion
                disables 522 | 511 -> 521: 1 LP: Raise all IL Buyable 2s-3's effects by ^1.25
                disables 521 | 511 -> 522: 1 LP: Raise all IL Buyable 1s's effect by ^1.25

                521 OR 522 -> 601: Req 8 LP: [PERMANENT] Unlock Color Coordination





                COLOR COORDINATION:
                you may not enter any color if you're in ILC, and vice-versa
                    Red - Alpha reduced by ^0.5
                    Green - All non-alpha resources reduced by ^0.5
                    Blue - Upgrades and Buyables effectiveness reduced by 50%

                    Red - Goal: 1e1000 Alpha
                        PB: Alpha is increased by Decimal.max(PB_in_challenge, 10).log10().log10().pow(Decimal.log(100, 3)).pow10()
                            (at it's peak at ~2e23, ~1.61x per OoM)
                        reward: Alpha increased by ^1.025
                    Green - Goal: 1e1000 Alpha
                        PB: Highest layer's resource gain is raised Decimal.max(PB_in_challenge, 10).log10().log10().mul(0.01).add(1)
                        reward: All resources above Alpha increased by ^1.025
                    Blue - Goal: 1e1000 Alpha
                        PB: Upgrades and Buyables are + Decimal.max(PB_in_challenge, 10).log10().log10().mul(2) % more effective
                        reward: Upgrades and Buyables are +5% more effective

                    (stage 2 colors unlocked w/ permanent tree upgrade)
                    Yellow - Alpha is reduced by ^0.75 to exponent
                    Purple - Layer scaling is 5x as fast
                    Cyan - All upgrades and buyables scale ^2 as fast

                    Yellow - Goal: 1e15000 Alpha


                Combined challenges also increase PB (but ngl idk why u would do that instead of doing that directly)
                    Red + Green - Goal: 1e2000 Alpha
                        reward: make minor feature Layer Galaxies, which doesn't reset on Meta-Prestige
                            Requires Layer 7+(3x) (x = bought)
                            Each upgrade and buyable bought in each layer boosts that layer's resource by (1.2^x)^(total bought)
                    Red + Blue - Goal: 1e1500 Alpha
                        reward: make minor feature Layer Shifts, which doesn't reset on Meta-Prestige
                            Requires Layer x (x = bought)
                            Do a 2nd highest layer reset to boost first x effective (visible) layers by (x + 1)^(max(x - layer#, 0))
                            see table ahead
                    Green + Blue - Goal: 1e1250 Alpha
                        reward: make minor feature Layer Speed, which doesn't reset on Meta-Prestige
                            Requires (10^2000 + 10x) Alpha (x = bought)
                            Boosts gain of all auto-generated resources by x^layer#
                            Every galaxy raises this effect by +^0.01

                    

                Layer Shifts
                // x = 1
                // Alpha:        2x
                // Beta:         1x
                // Gamma:        1x
                // Delta:        1x
                // Epsilon:      1x
                
                // x = 2
                // Alpha:        9x
                // Beta:         3x
                // Gamma:        1x
                // Delta:        1x
                // Epsilon:      1x
                
                // x = 3
                // Alpha:       64x
                // Beta:        16x
                // Gamma:        4x
                // Delta:        1x
                // Epsilon:      1x
                
                // x = 4
                // Alpha:      625x
                // Beta:       125x
                // Gamma:       25x
                // Delta:        5x
                // Epsilon:      1x
                
                // x = 4
                // Alpha:    7,296x
                // Beta:     1,216x
                // Gamma:      216x
                // Delta:       36x
                // Epsilon:      6x
                // Zeta:         1x
                // Eta:          1x
                
                // x = 5
                // Alpha:  117,649x
                // Beta:    16,807x
                // Gamma:    2,401x
                // Delta:      343x
                // Epsilon:     49x
                // Zeta:         7x
                // Eta:          1x
            */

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
                if (player.i.highest_layer.gte(get_layer_num_from_index(i).add(3))) {
                    player.i.upgrade_count[i] = get_infl_upg_target(get_layer_num_from_index(i), player.i.resources[i]).ceil()
                    tmp.i.buyables[11 + (10 * i)].buyMax()
                    tmp.i.buyables[12 + (10 * i)].buyMax()
                    tmp.i.buyables[13 + (10 * i)].buyMax()
                }

                let gen = D(0)

                if (player.i.highest_layer.gte(get_layer_num_from_index(i).add(2)) || i === 0) {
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
    layer_scaling() {
        const obj = {
            req: D(1e20),
            req_scale: D(1.1),
            root: D(4),
            root_scale: D(1.1)
        }
        
        return obj
    },
    estimated_layer_from_alpha() {
        let x = player.i.best.max(10).log10().log10()
        let a = tmp.i.layer_scaling.root.log10()
        let b = tmp.i.layer_scaling.root_scale.log10()
        let c = tmp.i.layer_scaling.req.log10().log10().neg()
        let d = tmp.i.layer_scaling.req_scale.log10().neg()

        return invQuad(x, b.div(2), a.sub(d).sub(b.mul(1.5)), d.mul(2).add(b).sub(a).sub(c))
    },
    estimated_partial_layer_from_highest() {
        let a = tmp.i.layer_scaling.root.mul(tmp.i.layer_scaling.root_scale.pow(player.i.highest_layer)).log10()
        let b = tmp.i.layer_scaling.root_scale.log10()
        let c = tmp.i.layer_scaling.req.pow(tmp.i.layer_scaling.req_scale.pow(player.i.highest_layer)).log10().log10().neg()
        let d = tmp.i.layer_scaling.req_scale.log10().neg()
        // .min(c) to cap it
        let x = player.i.resources[player.i.highest_layer.min(LAYERS_AVAIL - 1).toNumber()].max(10).log10().log10().min(c.neg())

        return invQuad(x, b.div(2), a.sub(d).sub(b.mul(1.5)), d.mul(2).add(b).sub(a).sub(c)).add(player.i.highest_layer)
    },
    meta_prest_gain() {
        // every layer past 5 (Zeta) increases meta-prestige amount by x layer-5
        // Eta: x1
        // Theta: x2
        // Iota: x6
        // Kappa: x24
        // etc.

        if (tmp.i.estimated_partial_layer_from_highest.lt(5)) {
            return D(0)
        }
        return tmp.i.estimated_partial_layer_from_highest.sub(5).factorial()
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

            arr[i] = reward_eff(player.i.upgrade_count[i], "set1", layer_num)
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


        arr[0] = arr[0].mul(tmp.i.buyables[11].effect)
        arr[0] = arr[0].mul(tmp.i.total_effs[0]["mul_1"])
        arr[0] = arr[0].mul(tmp.i.total_effs[0]["mul_2"])
        arr[0] = arr[0].mul(tmp.i.total_effs[0]["pre_1"])
        arr[0] = arr[0].mul(tmp.i.total_effs[0]["pre_2"])
        arr[0] = arr[0].mul(tmp.i.total_effs[0]["pre_3"])
        arr[0] = arr[0].mul(tmp.i.total_effs[0]["slf_1"])

        arr[0] = arr[0].mul(tmp.i.total_effs[1]["pre_2"])
        arr[0] = arr[0].mul(tmp.i.total_effs[1]["pre_3"])

        arr[0] = arr[0].mul(tmp.i.resource_eff[1])
        arr[0] = arr[0].mul(tmp.i.resource_eff[2])
        arr[0] = arr[0].mul(tmp.i.resource_eff[3])
        arr[0] = arr[0].mul(tmp.i.resource_eff[4])
        arr[0] = arr[0].mul(tmp.i.resource_eff[5])
        arr[0] = arr[0].mul(tmp.i.resource_eff[6])
        arr[0] = arr[0].mul(tmp.i.resource_eff[7])

        for (let i = 1; i < LAYERS_AVAIL; i++) {
            arr[i] = arr[i].mul(tmp.i.buyables[11 + 10 * i].effect)
            arr[i] = arr[i].mul(tmp.i.total_effs[i]["mul_1"])
            arr[i] = arr[i].mul(tmp.i.total_effs[i]["mul_2"])
            arr[i] = arr[i].mul(tmp.i.total_effs[i]["pre_1"])
            arr[i] = arr[i].mul(tmp.i.total_effs[i]["slf_1"])

            if (i < LAYERS_AVAIL - 1) {
                arr[i] = arr[i].mul(tmp.i.total_effs[i + 1]["pre_2"])
                arr[i] = arr[i].mul(tmp.i.total_effs[i + 1]["pre_3"])
    
                arr[i] = arr[i].mul(tmp.i.resource_eff[i + 1])
            }
            if (i < LAYERS_AVAIL - 2) {
                arr[i] = arr[i].mul(tmp.i.resource_eff[i + 2])
            }
            if (i < LAYERS_AVAIL - 3) {
                arr[i] = arr[i].mul(tmp.i.resource_eff[i + 3])
            }
            if (i < LAYERS_AVAIL - 4) {
                arr[i] = arr[i].mul(tmp.i.resource_eff[i + 4])
            }
            if (i < LAYERS_AVAIL - 5) {
                arr[i] = arr[i].mul(tmp.i.resource_eff[i + 5])
            }
            if (i < LAYERS_AVAIL - 6) {
                arr[i] = arr[i].mul(tmp.i.resource_eff[i + 6])
            }
        }

        return arr
    },
    resource_next() {
        const arr = [D(0), D(0), D(0), D(0), D(0), D(0), D(0), D(0)]
        // this is used for the next one, so arr[0] actually means arr[0] needed for next arr[1] point

        arr[0] = tmp.i.resource_gain[1] 
        
        arr[0] = arr[0].div(tmp.i.buyables[21].effect)
        arr[0] = arr[0].div(tmp.i.total_effs[1]["mul_1"])
        arr[0] = arr[0].div(tmp.i.total_effs[1]["mul_2"])
        arr[0] = arr[0].div(tmp.i.total_effs[1]["pre_1"])
        arr[0] = arr[0].div(tmp.i.total_effs[1]["slf_1"])
        
        arr[0] = arr[0].div(tmp.i.total_effs[2]["pre_2"])
        arr[0] = arr[0].div(tmp.i.total_effs[2]["pre_3"])
        
        arr[0] = arr[0].div(tmp.i.resource_eff[2])
        arr[0] = arr[0].div(tmp.i.resource_eff[3])
        arr[0] = arr[0].div(tmp.i.resource_eff[4])
        arr[0] = arr[0].div(tmp.i.resource_eff[5])
        arr[0] = arr[0].div(tmp.i.resource_eff[6])
        arr[0] = arr[0].div(tmp.i.resource_eff[7])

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

            if (i < LAYERS_AVAIL - 1) {
                arr[i] = arr[i].div(tmp.i.buyables[21 + 10 * i].effect)
                arr[i] = arr[i].div(tmp.i.total_effs[i + 1]["mul_1"])
                arr[i] = arr[i].div(tmp.i.total_effs[i + 1]["mul_2"])
                arr[i] = arr[i].div(tmp.i.total_effs[i + 1]["pre_1"])
                arr[i] = arr[i].div(tmp.i.total_effs[i + 1]["slf_1"])
            }

            if (i < LAYERS_AVAIL - 2) {
                arr[i] = arr[i].div(tmp.i.total_effs[i + 2]["pre_2"])
                arr[i] = arr[i].div(tmp.i.total_effs[i + 2]["pre_3"])

                arr[i] = arr[i].div(tmp.i.resource_eff[i + 2])
            }

            if (i < LAYERS_AVAIL - 3) {
                arr[i] = arr[i].div(tmp.i.resource_eff[i + 3])
            }

            if (i < LAYERS_AVAIL - 4) {
                arr[i] = arr[i].div(tmp.i.resource_eff[i + 4])
            }

            if (i < LAYERS_AVAIL - 5) {
                arr[i] = arr[i].div(tmp.i.resource_eff[i + 5])
            }

            if (i < LAYERS_AVAIL - 6) {
                arr[i] = arr[i].div(tmp.i.resource_eff[i + 6])
            }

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
                    // .pow(layer.sub(1).mul(0.25).add(0.75))
                    // .pow(player.i.highest_layer.sub(LAYERS_AVAIL - 1).mul(2))
                    
                } else {
                    // eff = eff.pow((layer.sub(1).mul(0.5).add(1)).div(layer.sub(1).mul(0.05).add(0.5)))
                }
            }

            eff = eff.mul(layer.factorial())

            // softcap required otherwise you inflate :D
            let softcapStart = D(1e10)
            let softcapPower = D(1)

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
        return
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

                            console.log(arr)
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

            ],
            unlocked(){
                return player.i.highest_layer.gte(6)
            },
        },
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
                                let x = false
                                return x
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

                                if (j === 0) {
                                    eff = eff.add(tmp.i.total_effs[i]["buy_1"].max(0))
                                }
                                if (j === 1) {
                                    eff = eff.add(tmp.i.total_effs[i]["buy_2"].max(0))
                                }
                                if (j === 2) {
                                    eff = eff.add(tmp.i.total_effs[i]["buy_3"].max(0))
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
                return `${get_infl_name(upgrade.layer_num())} Buyable ${upgrade.num}`
            },

            upgrade.stupidHack = () => {
                return shiftDown
            }

            upgrade.display = () => {
                // console.log(`%cbuyable id ${upgrade.id} detected ${shiftDown?'yes':'no'} shift`, `color: ${shiftDown?'#00FF00':'#FF0000'}`)
                let txt;
                let thingy = tmp.i.total_effs[upgrade.type]["buy_" + upgrade.num]
                txt = `You have ${format(player[upgrade.layer].buyables[upgrade.id], 0)} ${thingy.gte(1) ? '(+' + format(thingy) + ')' : ''} ${get_infl_name(upgrade.layer_num())} Buyable ${upgrade.num}.<br>`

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
                    txt += `${get_infl_name(upgrade.layer_num())}`
                }
                return txt
            }
            upgrade.canAfford = () => {
                let resource;
                resource = player[upgrade.layer].resources[upgrade.type];

                return Decimal.gte(resource, upgrade.cost());
            }
            upgrade.buy = () => {
                player[upgrade.layer].resources[upgrade.type] = player[upgrade.layer].resources[upgrade.type].sub(upgrade.cost());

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
        })()
    },
    clickables: {
        ...(() => {
            const obj = {}
            for (let i = 0; i < LAYERS_AVAIL; i++) {
                obj[(i * 10) + 11] = {
                    title() { return `Reset for ${get_infl_name(this.layer_num().add(1))}` } ,
                    layer_num() {
                        return get_layer_num_from_index(i)
                    },
                    display() {
                        let txt = `You will gain ${format(tmp.i.resource_gain[i+1])} ${get_infl_name(this.layer_num().add(1))} on reset.`
                        if (i >= 2) {
                            txt += `<br><br>You will also unlock auto-generation for ${get_infl_name(this.layer_num().sub(1))}.`
                        }
                        if (i >= 2) {
                            txt += `<br>You will also unlock upgrade and buyable automation for ${get_infl_name(this.layer_num().sub(2))}.`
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
        })()
    }
})