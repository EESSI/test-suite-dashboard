<template>
<div class="d-flex flex-column justify-content-start flex-grow-1 h-100 w-100 col-18 m-0 p-0 add-y-scroll-only">
    <div class="w-100 flex-grow-0 justify-content-center align-items-center">
        <h1>HPC dashboards</h1>
        <h2>Developed and maintained by the SURF HPCV team</h2>
    </div>
    <!-- Left column EAR, middle column Reframe, right XALT (future) -->
    <div class="d-flex w-100 justify-content-between align-items-left add-y-scroll-only align-top">
        <div class="col-sm text-left">
            <hr/>
            <h4 style="text-align: center">EAR dashboard</h4>
            <hr/>
            <p>Updates to be listed</p>
        </div>
        <div class="col-sm text-left">
            <hr/>
            <h4 style="text-align: center">Reframe dashboard</h4>
            <hr/>
            <b>Updates 15-17 July 2024</b>
            <ul>
                <li>Corrected the group and test record counts shown in the dropdown menus</li>
                <li>Improved ticks on the X axis, which sometimes showed way too many</li>
                <li>Fixed color for gpu_a100 and gpu_h100</li>
                <li>Fixed incorrect lines when production=*</li>
                <li>Fixed incorrect shape legend sorting when using a integer parameter (<a href="https://git.ia.surfsara.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/81">#81</a>)</li>
                <li>Some queries in the backend API have been optimized a bit</li>
                <li>Added option to select study=*, to see all groups and tests over all studies</li>
                <li>When having to show more than 10 color categories switch to a rainbow color scale and
                distribute the categories evenly over the scale. This might cause some categories to have similar
                colors, but with so many categories there is only so much we can do (looking at you, CUSOLVER/DGETRF_A100 showing size...)</li>
            </ul>
            <b>Known issues</b>
            <ul>
                <li>The timestamp of a test shown is not the precise time at which the test ran. Instead, a test has the <i>timestamp of when the Reframe run executing the test started</i>. This is a consequence of lack of detail that Reframe outputs and the data importing process.</li>
                <li><a href="https://git.ia.surfsara.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/78">#78</a> The zoom bars sometimes do not match the actual zoom</li>
                <li><a href="https://git.ia.surfsara.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/20">#20</a> The UI scalability is not optimal</li>
                <li><a href="https://git.ia.surfsara.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/73">#73</a> The busy/idle indicator isn't always correct, especially during plots taking a longer time</li>
                <li>See <a href="https://git.ia.surfsara.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues">here</a> for full list</li>
            </ul>
        </div>
        <div class="col-sm text-left">
            <!-- XALT -->                
        </div>
  </div>
</div>
</template>

<style>
.add-y-scroll-only {
    overflow-x:hidden!important;
    overflow-y:auto!important;
}
</style>