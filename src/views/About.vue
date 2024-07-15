<template>
<div class="d-flex flex-column justify-content-start flex-grow-1 w-100 col-18 m-0 p-0">
    <div class="container d-flex w-100 h-100 flex-grow-1 justify-content-center align-items-center">
        <h1>Dashboard made by the SURF HPCV team</h1>
    </div>
    <!-- Left column EAR, middle column Reframe, right XALT (future) -->
    <div class="container align-items-left">
        <div class="row">
            <div class="col-sm text-left">
                <h3>EAR dashboard updates</h3>
            </div>
            <div class="col-sm text-left">
                <h3>Reframe dashboard updates</h3>    
                <b>15 July 2024</b>
                <ul>
                    <li>Corrected the group and test record counts shown in the dropdown menus</li>
                    <li>Fixed color for gpu_a100 and gpu_h100</li>
                    <li>Fixed incorrect lines when production=*</li>
                    <li>Some queries in the backend API have been optimized a bit</li>
                    <li>Added option to select study=*, to see all groups and tests over all studies</li>
                    <li>When having to show more than 10 color categories switch to a rainbow color scale and
                    distribute the categories evenly over the scale. This might cause some categories to have similar
                    colors, but with so many categories there is only so much we can do (looking at you, CUSOLVER/DGETRF_A100 showing size...)</li>
                </ul>
                <h3>Known issues</h3>
                <ul>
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
</div>
</template>