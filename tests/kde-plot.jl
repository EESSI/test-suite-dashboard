using Plots, KernelDensity, StatsBase, StatsPlots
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
        
vandercorput(num::Integer, base::Integer) = sum(d * Float64(base) ^ -ex for (ex, d) in enumerate(digits(num, base=base)))

#system = "snellius:rome"
system = "snellius:genoa"
        
Y = values[system]
N = length(Y)
        
k = kde(Y)
dens = pdf(k, Y)
max_dens = maximum(dens)
        
q = vandercorput.(1:N, 2)[competerank(Y)]

barwidth = 0.75 
width = 0.4 * barwidth
x_jitter = width./max_dens .*  (q .- 0.5) .* 2 .* dens

scatter(x_jitter, Y)
violin!(fill(0, N), Y, alpha=0.5)

#savefig("out.png")
