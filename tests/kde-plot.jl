using Plots, KernelDensity, StatsBase, StatsPlots
import JSON

d = JSON.parse(open("beeswarm-data.json","r"))

XVAR = "bottleneck_bandwidth"
YVAR = "flops_per_gpu"

DIRECT_XVARS = ["system", "environment", "software_stack"]

values = Dict()
for rec in d["timeseries"]
    if XVAR ∈ DIRECT_XVARS
        xval = rec[XVAR]
    else
        tps = rec["test_parameters"]
        idx = findfirst(x -> x["name"] == XVAR, tps)
        if !isnothing(idx)
            xval = tps[idx]["value"]
        else
            # XVAR not present on record, skip
            continue
        end
    end

    pvs = rec["performance_variables"]
    idx = findfirst(x -> x["name"] == YVAR, pvs)
    if !isnothing(idx)
        value = pvs[idx]["value"]
        if !isnothing(value)
            if haskey(values, xval)
                push!(values[xval], value)
            else
                values[xval] = [value]
            end
        else
            # null value, skip
            continue
        end
    end

end
        
vandercorput(num::Integer, base::Integer) = sum(d * Float64(base) ^ -ex for (ex, d) in enumerate(digits(num, base=base)))

xval = 200
        
Y = values[xval]
N = length(Y)
        
k = kde(Y)
dens = pdf(k, Y)
max_dens = maximum(dens)
        
q = vandercorput.(1:N, 2)[competerank(Y)]

barwidth = 0.75
width = 0.4 * barwidth
x_jitter = width./max_dens .*  (q .- 0.5) .* 2 .* dens

B = 100
yrange = maximum(Y) - minimum(Y)
step = yrange / B
bandwidth = 4.0 * step

scatter(x_jitter, Y)
violin!(fill(0, N), Y, alpha=0.5, bandwidth=bandwidth)

#savefig("out.png")
