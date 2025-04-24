# After https://observablehq.com/@d3/kernel-density-estimation
using Plots, KernelDensity, Statistics, StatsBase, StatsPlots
import JSON

d = JSON.parse(open("beeswarm-data.json","r"))

values = Dict()
for rec in d["timeseries"]
    system = rec["system"]
    pvs = rec["performance_variables"]
    idx = findfirst(x -> x["name"] == "read_bw", pvs)
    if !isnothing(idx)
        value = pvs[idx]["value"]
        if haskey(values, system)
            push!(values[system], value)
        else
            values[system] = [value]
        end
    end
end

#system = "snellius:rome"
system = "snellius:genoa"

Y = values[system]
N = length(Y)

function epanechnikov(bandwidth)
  return x -> abs(x /= bandwidth) <= 1 ? 0.75 * (1 - x^2) / bandwidth : 0
end

function kde(kernel, anchors, data)
    return map(a -> mean(map(d -> kernel(a - d), data)), anchors)
end

# Pseudo-random jitter
vandercorput(num::Integer, base::Integer) = sum(d * Float64(base) ^ -ex for (ex, d) in enumerate(digits(num, base=base)))

# Split the Y range into B threshold locations, where the kernels are anchored.
B = 100
miny = minimum(Y)
maxy = maximum(Y)
step = (maxy - miny) / B
bandwidth = 4.0 * step

# Compute density contour from point Y values and anchor locations
anchor_range = miny:step:maxy
density_values = kde(epanechnikov(bandwidth), anchor_range, Y)
max_dens = maximum(density_values)

width = 0.4

sort!(Y)
X = []

for (yidx, y) in enumerate(Y)
    # Set X point position to be on the density contour, based on their Y position
    didx = 1 + trunc(Int, (y-miny)/(maxy-miny)*B)
    x = density_values[didx]
    # Then, slightly offset the X position to inside of the contour
    scale = vandercorput(yidx-1, 2)
    x_jittered = x * (2 * width / max_dens) * (scale - 0.5)
    push!(X, x_jittered)
end

"""
X = map(y -> density_values[1+trunc(Int, (y-miny)/(maxy-miny)*B)][2], Y)

offset = vandercorput.(1:N, 2)[competerank(Y)]
X_jittered = X .* (2 * width / max_dens) .* (offset .- 0.5) 
"""

scatter(X, Y)

violin!(fill(0, N), Y, alpha=0.5)

#savefig("out.png")
