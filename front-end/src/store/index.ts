import { createStore } from 'vuex'

interface JobInfo {
    app_name: string, 
    avg_frequency: number, 
    dc_power: number, 
    job_id: number, 
    policy: string, 
    procs: number, 
    threshold: number, 
    time: number
}

interface Query {
    ids: string[]
}

export default createStore({
  state: {
      jobData: new Array<JobInfo>(),
      currentQuery: { ids:[] } as Query,
  },
  mutations: {
      SET_JOBDATA(state, payload: Array<JobInfo>){
          state.jobData = payload;
      },
      SET_CURRENT_QUERY(state, payload: Query){
          state.currentQuery = payload;
      }
  },
  actions: {
      get_jobdata({commit}, {ids}){
          return fetch('http://localhost:7777/job-stats', { 
                method: 'POST',
                body: JSON.stringify({'ids':ids}),
                headers: {
                    "Content-type": "application/json; charset=UTF-8"
                },
            })
            .then((response) => {
              if(response.ok){
                return response.json();
              }
              else{
                throw new Error(`Server responded with ${response.statusText}..`)
              }
            })
            .then((jobdata: JobInfo[])=>{
                commit('SET_JOBDATA', jobdata)
                return jobdata
            })
      }
  },
  modules: {
  }
})

export {JobInfo, Query}