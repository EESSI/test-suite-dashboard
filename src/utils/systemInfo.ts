const SYSTEMPARTTIONS = {
    'tcn': {
        'rome': [4,525],
        'genoa': [527,1263],
    },
    'fcn': {
        'rome': [1,72],
        'genoa': [72,120],
    },
    'gcn': {
        'xeon': [7,72],
        'epyc': [74,160],
    },
    'hcn': {
        'rome': [1,4],
    }
}

const SYSTEMROOFLINEINFORMATION = {
    'rome':{
        'DPRPeakSingleCore':41.6,
        'nrOfCores': 128,
        'DRAMBandWidth': 409.60,
    },
    'genoa':{
        'DPRPeakSingleCore':38.4,
        'nrOfCores': 192,
        'DRAMBandWidth': 921.6,
    },
    'xeon':{
        'DPRPeakSingleCore':76.8,
        'nrOfCores': 72,
        'DRAMBandWidth': 409.6,
    },
    'epyc':{
        'DPRPeakSingleCore':43.2,
        'nrOfCores': 64,
        'DRAMBandWidth': 921.6,
    }
}

export { SYSTEMPARTTIONS, SYSTEMROOFLINEINFORMATION }