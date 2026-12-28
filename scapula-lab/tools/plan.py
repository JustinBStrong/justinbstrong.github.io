from build import *
import build

def solve(q, idx, res, max_nfev=90):
    y = q.copy()
    def f(x):
        y[idx] = x
        pose(y)
        return res()
    z = least_squares(f, y[idx], ftol=1e-12, gtol=1e-12, xtol=1e-12, max_nfev=max_nfev)
    f(z.x)
    assert np.linalg.norm(z.fun) < 1e-4, (idx, z.x, z.fun)
    return y

def interp_flx(t_val):
    return upright(np.array([np.interp(t_val, times, col) for col in moving.T]))

def arm(u, mode, comp=False):
    if mode == "wall":
        u_s = min(1.0, u)
        lift = max(0.0, u - 1.0) / 0.15
        q = interp_flx(1.62 + 0.72 * u_s)
        if not comp:
            # Slide follows natural overhead rhythm; lift-off adds clear upward rotation & posterior tilt.
            q[10] += np.deg2rad(9.5 * lift)
            q[9] -= np.deg2rad(1.4 * lift)
            q[8] += np.deg2rad(2.0 * lift)
        else:
            # Illustrative compensation: upper-trap shrug + stalled upward rotation + anterior tilt.
            q[10] = np.deg2rad(27.0 + 11.0 * u_s + 0.5 * lift)
            q[9] = np.deg2rad(-7.5 + 6.5 * u_s + 1.5 * lift)
            q[8] = np.deg2rad(-2.5 - 1.5 * u_s)
        x = solve(q, [6, 7, 11], ac)
        x[15] = np.deg2rad(90 - u_s * (50 if not comp else 44))
        x[14] = -0.7
        el_z = 0.195 + (0.032 * u_s if comp else 0.0)
        fore_z_off = 0.030 + (0.045 * u_s if comp else 0.0)
        def fun():
            el = xyz("ulna") - xyz("humerus")
            fore = xyz("hand") - xyz("ulna")
            return [
                xyz("ulna")[2] - el_z,
                el[1] - 0.254 * np.sin(np.deg2rad(u_s * (50 if not comp else 44))),
                fore[0],
                fore[2] + fore_z_off,
            ]
        x = solve(x, [12, 13, 14, 15], fun)
        if u <= 1.0:
            x[3] = 0.26 - xyz("ulna")[0]
            pose(x)
        else:
            ref = arm(1.0, "wall", comp)
            x[3] = ref[3]
            pull_el = 0.024 if not comp else 0.015
            pull_wr = 0.016 if not comp else 0.010
            def fun_lift():
                fore = xyz("hand") - xyz("ulna")
                return [
                    xyz("ulna")[0] - (0.26 - pull_el * lift),
                    xyz("ulna")[2] - el_z,
                    fore[0] + pull_wr * lift,
                    fore[2] + fore_z_off,
                ]
            x = solve(x, [12, 13, 14, 15], fun_lift)
        return x

    if mode == "plus":
        q = interp_flx(1.38)
        p_press = max(0.0, -u)
        p_plus = max(0.0, u)
        if not comp:
            # Coupled multi-DOF protraction + gentle upward rotation & posterior-tilt control.
            q[8] = np.deg2rad(-6.5 - 7.5 * p_press + 18.0 * p_plus)
            q[10] = np.deg2rad(21.0 - 3.5 * p_press + 6.5 * p_plus)
            q[9] = np.deg2rad(-7.6 + 0.5 * p_press - 1.0 * p_plus)
        else:
            # Illustrative compensation: minimal protraction + upper-trap shrug + anterior tilt/winging.
            q[8] = np.deg2rad(-6.5 - 7.5 * p_press + 4.0 * p_plus)
            q[10] = np.deg2rad(21.0 - 3.5 * p_press - 9.0 * p_plus)
            q[9] = np.deg2rad(-7.6 + 0.5 * p_press + 6.5 * p_plus)
        x = solve(q, [6, 7, 11], ac)
        x[14] = -0.52
        x[15] = np.deg2rad(62.0 * p_press)
        x = solve(x, [12, 13], lambda: xyz("hand")[1:] - np.array([-0.005, 0.182]))
        x[3] = 0.44 - xyz("hand")[0]
        pose(x)
        return x

    if mode == "punch":
        q = interp_flx(1.38)
        if not comp:
            q[8] = np.deg2rad(-7.0 + 19.0 * u)
            q[10] = np.deg2rad(19.0 + 7.0 * u)
            q[9] = np.deg2rad(-7.5 - 1.0 * u)
        else:
            q[8] = np.deg2rad(-7.0 + 5.0 * u)
            q[10] = np.deg2rad(19.0 - 8.5 * u)
            q[9] = np.deg2rad(-7.5 + 6.5 * u)
        x = solve(q, [6, 7, 11], ac)
        x[14] = -0.52
        x[15] = 0.0
        x = solve(x, [12, 13], lambda: xyz("hand")[1:] - np.array([-0.005, 0.182]))
        return x

    if mode == "hug":
        q = interp_flx(1.38)
        if not comp:
            q[8] = np.deg2rad(-13.0 + 22.0 * u)
            q[10] = np.deg2rad(17.0 + 7.5 * u)
            q[9] = np.deg2rad(-7.3 - 0.9 * u)
        else:
            q[8] = np.deg2rad(-13.0 + 8.0 * u)
            q[10] = np.deg2rad(17.0 - 7.5 * u)
            q[9] = np.deg2rad(-7.3 + 6.5 * u)
        x = solve(q, [6, 7, 11], ac)
        x[15] = np.deg2rad(22.0)
        x[12] = 0.35 + u
        x[14] = -0.2
        def fun():
            v = xyz("hand") - xyz("humerus")
            a = 1.04 - u * 1.27
            return [v[1] + 0.135, v[2] * np.cos(a) - v[0] * np.sin(a)]
        x = solve(x, [12, 13], fun)
        return x

    if mode == "arnold":
        # Front-rack -> open to scapular plane -> overhead lockout showing upward rotation, posterior tilt & external rotation.
        q = interp_flx(1.40 + 2.15 * u)
        if comp:
            q[10] = np.deg2rad(22.0 + 13.0 * u)
            q[9] = np.deg2rad(-7.5 + 8.0 * u)
            q[8] = np.deg2rad(-4.0 + 3.0 * u)
        x = solve(q, [6, 7, 11], ac)
        open_p = min(1.0, u / 0.45)
        open_s = open_p * open_p * (3 - 2 * open_p)
        press_p = max(0.0, (u - 0.15) / 0.85)
        press_s = press_p * press_p * (3 - 2 * press_p)
        x[12] = np.deg2rad(76.0 - 36.0 * open_s)
        x[13] = np.deg2rad(44.0 + (62.0 if not comp else 52.0) * press_s)
        x[14] = np.deg2rad(-25.0 - 45.0 * open_s + 50.0 * press_s)
        x[15] = np.deg2rad(102.0 - 94.0 * press_s)
        pose(x)
        return x

    if mode == "row":
        # Full protraction-to-retraction glide along the ribs (serratus lengthening under control, rhomboids/mid-trap retracting).
        q = interp_flx(1.38)
        if not comp:
            q[8] = np.deg2rad(10.0 - 27.0 * u)
            q[10] = np.deg2rad(22.0 - 8.0 * u)
            q[9] = np.deg2rad(-8.0 + 0.6 * u)
        else:
            q[8] = np.deg2rad(10.0 - 9.0 * u)
            q[10] = np.deg2rad(22.0 - 14.0 * u)
            q[9] = np.deg2rad(-8.0 + 7.5 * u)
        x = solve(q, [6, 7, 11], ac)
        x[14] = np.deg2rad(-25.0 - 25.0 * u)
        x[15] = np.deg2rad(10.0 + 78.0 * u)
        x[12] = np.deg2rad(78.0 - 115.0 * u)
        x[13] = np.deg2rad(58.0 - 34.0 * u)
        pose(x)
        return x

    raise ValueError("Unknown exercise mode: " + mode)

def init():
    global times, moving
    model(p)
    times, moving, *_ = read("flx01")
