// Antigravity-style Winter Frost, Crystalline Ice & 60 FPS Snowfall Shader for Windows Terminal
// Configured in Windows Terminal settings.json -> profiles.defaults."experimental.pixelShaderPath"

Texture2D shaderTexture;
SamplerState samplerState;

cbuffer PixelShaderSettings
{
    float Time;
    float Scale;
    float2 Resolution;
    float4 Background;
};

// Hash helpers (pure HLSL)
float hash12(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}

float2 hash22(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * float3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.xx + p3.yz) * p3.zy);
}

// Smooth 2D value noise
float noise2D(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i + float2(0.0, 0.0));
    float b = hash12(i + float2(1.0, 0.0));
    float c = hash12(i + float2(0.0, 1.0));
    float d = hash12(i + float2(1.0, 1.0));
    return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}

// Ridged multi-octave noise for delicate crystalline frost / ice-fern filaments
float frostFilaments(float2 p)
{
    float v = 0.0;
    float amp = 0.52;
    float2x2 rot = float2x2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++)
    {
        float n = noise2D(p);
        float ridge = 1.0 - abs(n * 2.0 - 1.0);
        ridge = ridge * ridge * ridge;
        v += ridge * amp;
        p = mul(rot, p) * 2.15 + float2(13.7, 7.3);
        amp *= 0.5;
    }
    return saturate(v);
}

// One parallax snowfall layer using a 3x3 cellular neighborhood (zero flicker, perfectly round discs)
float snowLayer(float2 fragPx, float cellSize, float fallSpeed, float swayAmp, float flakeRadius, float seed)
{
    float wind = sin(Time * 0.25 + seed) * 14.0 + Time * (fallSpeed * 0.18);
    float2 p = fragPx;
    p.y -= Time * fallSpeed;
    p.x -= wind;

    float2 grid = p / cellSize;
    float2 cell = floor(grid);
    float2 local = frac(grid);

    float accum = 0.0;
    for (int dy = -1; dy <= 1; dy++)
    {
        for (int dx = -1; dx <= 1; dx++)
        {
            float2 neighbor = cell + float2((float)dx, (float)dy);
            float2 rnd = hash22(neighbor + seed * 37.13);

            // Keep density sparse and tasteful
            if (rnd.x > 0.42) continue;

            float phase = rnd.y * 6.2831853;
            float2 offset = float2(
                0.22 + 0.56 * frac(rnd.x * 17.3) + sin(Time * (0.7 + rnd.y * 0.8) + phase) * (swayAmp / cellSize),
                0.22 + 0.56 * rnd.y
            );

            float2 diff = (float2((float)dx, (float)dy) + offset - local) * cellSize;
            float dist = length(diff);
            float r = flakeRadius * (0.65 + 0.65 * frac(rnd.x * 9.7));

            // Soft anti-aliased glowing snow circle
            float disc = smoothstep(r, r * 0.18, dist);
            float halo = exp(-dist * dist / (r * r * 1.9)) * 0.28;
            float twinkle = 0.82 + 0.18 * sin(Time * 2.1 + phase * 2.0);
            accum += (disc + halo) * twinkle;
        }
    }
    return saturate(accum);
}

float4 main(float4 pos : SV_POSITION, float2 tex : TEXCOORD) : SV_TARGET
{
    float4 src = shaderTexture.Sample(samplerState, tex);
    float2 res = max(Resolution, float2(1.0, 1.0));
    float2 fragPx = tex * res;
    float dpi = max(Scale, 1.0);

    // Detect dark vs light background so frost & snow look great on any theme
    float bgLuma = dot(Background.rgb, float3(0.299, 0.587, 0.114));
    bool isLight = bgLuma > 0.5;

    float3 snowColor = isLight ? float3(0.45, 0.68, 0.92) : float3(0.84, 0.93, 1.00);
    float3 frostColor = isLight ? float3(0.55, 0.76, 0.96) : float3(0.56, 0.80, 0.98);
    float3 iceHighlight = isLight ? float3(0.95, 0.98, 1.00) : float3(0.92, 0.97, 1.00);

    // -------------------------------------------------------------------------
    // 1. Three-layer parallax 60 FPS anti-aliased snowfall
    // -------------------------------------------------------------------------
    float snowFar  = snowLayer(fragPx, 92.0 * dpi, 18.0 * dpi, 5.0 * dpi, 1.35 * dpi, 1.0);
    float snowMid  = snowLayer(fragPx, 130.0 * dpi, 32.0 * dpi, 9.0 * dpi, 2.05 * dpi, 2.0);
    float snowNear = snowLayer(fragPx, 185.0 * dpi, 52.0 * dpi, 14.0 * dpi, 2.90 * dpi, 3.0);

    float topFade = smoothstep(0.0, 28.0 * dpi, fragPx.y);
    float snowAlpha = (snowFar * 0.28 + snowMid * 0.45 + snowNear * 0.62) * topFade;

    // -------------------------------------------------------------------------
    // 2. Crystalline frost / ice-fern vignette around corners & bottom bar
    // -------------------------------------------------------------------------
    float2 uv = tex;
    float2 bl = float2(uv.x * (res.x / res.y), 1.0 - uv.y);
    float2 br = float2((1.0 - uv.x) * (res.x / res.y), 1.0 - uv.y);
    float cornerDist = min(length(bl), length(br));

    float cornerMask = smoothstep(0.42, 0.0, cornerDist);
    float bottomBand = smoothstep(110.0 * dpi, 0.0, res.y - fragPx.y);

    float2 crystalCoord = fragPx / (26.0 * dpi);
    float crystal = frostFilaments(crystalCoord);
    float fineCrystal = frostFilaments(crystalCoord * 2.4 + float2(4.2, 9.1));
    float frostPattern = saturate(crystal * 0.65 + fineCrystal * 0.55);

    float frostGrow = lerp(0.55, 1.0, saturate(Time / 20.0));
    float frostAlpha = (cornerMask * (0.20 + 0.32 * frostPattern) + bottomBand * 0.06 * frostPattern) * frostGrow;

    float edgeGlow = smoothstep(42.0 * dpi, 0.0, res.y - fragPx.y) * 0.09;

    // -------------------------------------------------------------------------
    // 3. Smooth snow accumulation (drift) along the bottom edge
    // -------------------------------------------------------------------------
    float distFromBottom = res.y - fragPx.y;
    float pileProgress = lerp(0.28, 1.0, saturate(Time / 45.0));

    float xNorm = fragPx.x / (140.0 * dpi);
    float wave =
        0.50 +
        0.24 * sin(xNorm * 1.9 + 0.4) +
        0.16 * sin(xNorm * 4.3 + 2.1) +
        0.10 * sin(xNorm * 8.7 + 0.9);
    float edgeBias = 1.0 + 0.35 * pow(abs(tex.x * 2.0 - 1.0), 1.6);
    float driftHeightPx = (3.0 + 9.0 * wave * edgeBias) * pileProgress * dpi;

    float driftBody = smoothstep(driftHeightPx + 1.5 * dpi, driftHeightPx - 2.0 * dpi, distFromBottom);
    float driftCrest = exp(-pow((distFromBottom - driftHeightPx) / (1.8 * dpi), 2.0));

    // -------------------------------------------------------------------------
    // 4. Composite everything softly over the terminal pixels
    // -------------------------------------------------------------------------
    float3 col = src.rgb;

    col = lerp(col, frostColor, saturate(frostAlpha * 0.55 + edgeGlow));
    col = lerp(col, lerp(frostColor, iceHighlight, 0.65), driftBody * (isLight ? 0.32 : 0.24));
    col = lerp(col, iceHighlight, driftCrest * (isLight ? 0.45 : 0.42));
    col = lerp(col, snowColor, saturate(snowAlpha));

    return float4(col, src.a);
}
