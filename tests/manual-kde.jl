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

function kde(kernel, thresholds, data)
    return map(t -> (t, mean(map(d -> kernel(t - d), data))), thresholds)
end

vandercorput(num::Integer, base::Integer) = sum(d * Float64(base) ^ -ex for (ex, d) in enumerate(digits(num, base=base)))

B = 100
miny = minimum(Y)
maxy = maximum(Y)
step = (maxy - miny) / B

bandwidth = 4.0 * step
th_range = miny:step:maxy
density_points = kde(epanechnikov(bandwidth), th_range, Y)

max_dens = maximum(map(x -> x[2], density_points))

# Place points on the density contour, based on their Y position
X = map(y -> density_points[1+trunc(Int, (y-miny)/(maxy-miny)*B)][2], Y)

width = 0.4

offset = vandercorput.(1:N, 2)[competerank(Y)]
X_jittered = X .* (2 * width / max_dens) .* (offset .- 0.5) 
scatter(X_jittered, Y)

violin!(fill(0, N), Y, alpha=0.5)

#savefig("out.png")
