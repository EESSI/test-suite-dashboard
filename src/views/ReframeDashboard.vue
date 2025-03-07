<template>

  <div class="d-flex w-100 h-100 flex-row flex-grow-1 justify-content-between">
  
      <!-- 1st column: plot controls and stats -->
      <div class="d-flex flex-column justify-content-start flex-grow-1 w-100 col-3 m-0 p-0">

          <!-- Save buttons -->
          <div class="d-flex card row shadow m-0 mr-1 p-1">
            <div class="btn-group" role="group">
              <button class="btn btn-sm btn-dark m-0 mr-1" @click="export_jpg()">Save to JPG</button>
              <button class="btn btn-sm btn-dark m-0 mr-1" @click="export_png()">Save to PNG</button>
              <button class="btn btn-sm btn-dark m-0" @click="export_svg()">Save to SVG</button>
            </div>
          </div>

          <!-- Statistics -->
          <div class="d-flex card shadow m-0 mr-1 p-1 record-stats record-stats-card">
            <div class="instructions" @click="instructions = 'records'">
                <img v-if="instructions == 'records'" class="icon" src="@/assets/instructions128active.png"/>
                <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>
            <div v-if="!fetching_data" class="container">
              <div class="row justify-content-center">
                <label class="mr-1 p-0 mb-0 mt-1">{{fetched_records.length}} records retrieved based on test selection:</label>
              </div>
              <div class="row justify-content-center">
                <label class="mr-1 p-0 mb-0 mt-0">{{num_matching_records}} records with valid "{{y_variable}}" value</label>
              </div>
              <div class="row justify-content-center">
                <label class="mr-1 p-0 mb-0 mt-0" style="color: red">{{num_ignored_records > 0 ? `${num_ignored_records} records with a null/NaN value ignored`: ""}}</label>
              </div>
              <div class="row justify-content-center">
                <label class="mr-1 p-0 mb-1 mt-0">{{num_failed_records}} records of failed tests</label>
              </div>
              <div class="row justify-content-center">
                <label class="mr-1 p-0 mb-0 mt-1" :style="{color: num_filtered_records == 0 ? 'red' : 'black'}">{{num_filtered_records}} records left after filtering</label>
              </div>
              <div class="row justify-content-center"><label><p/></label></div>
            </div>
          </div>

          <!-- Test selection -->
          <div class="d-flex card shadow flex-grow-0 m-0 mr-1 p-1">
            <label class="mr-1"><b>Test selection</b></label>
            <div class="instructions" @click="instructions = 'test selection'">
                <img v-if="instructions == 'test selection'" class="icon" src="@/assets/instructions128active.png"/>
                <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>
            <div class="container">
                <div class="row">
                    <div class="col-4"><label for="start_date" class="mr-1">Start date</label></div>
                    <div class="col-5">
                        <input id="start_date" v-model="start_date" @change="allow_record_fetch = true" type="date" />
                    </div>
                    <div class="col-1 pl-0">
                        <div v-if="start_date != ''" class="ml-1 pl-2 pr-2 push-button" @click.stop="start_date_cleared">Clear</div>
                        <label v-else class="mr-1">(optional)</label>
                    </div>
                </div>
                <div class="row">
                    <div class="col-4"><label for="end_date" class="mr-1">End date</label></div>
                    <div class="col-5">
                        <input id="end_date" v-model="end_date" @change="allow_record_fetch = true" type="date" />
                    </div>
                    <div class="col-1 pl-0">
                        <div v-if="end_date != ''" class="ml-1 pl-2 pr-2 push-button" @click.stop="end_date_cleared">Clear</div>
                        <label v-else class="mr-1">(optional)</label>
                    </div>
                </div>
                <div class="row">
                    <div class="col-4">&nbsp;</div>
                    <div class="ml-1 pl-2 pr-2 mt-2 push-button" @click.stop="last_period(7)"><span>Week</span></div>
                    <div class="ml-1 pl-2 pr-2 mt-2 push-button" @click.stop="last_period(30)"><span>Month</span></div>
                    <div class="ml-1 pl-2 pr-2 mt-2 mb-2 push-button" @click.stop="last_period(365)"><span>Year</span></div>
                </div>
                <div class="row">
                    <div class="col-4"><label class="mr-1">Study</label></div>
                    <div class="col-7">
                        <select class="custom-select custom-select-sm mr-2" v-model="study" @change="study_changed">
                            <option :value="''">*</option>
                            <option v-for="item in studies" :key="item.name" v-bind:value="item.name">{{item.name}}</option>
                        </select>
                    </div>
                    <div class="col-1 pl-0"><label>({{studies.length}})</label></div>
                </div>
                <div class="row">
                    <div class="col-4"><label class="mr-1">Group</label></div>
                    <div class="col-7">
                        <select class="custom-select custom-select-sm mr-2 mr-2" v-model="group" @change="group_changed">
                            <option :value="null" disabled>Select a group...</option>
                            <option v-for="item in groups" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.doc_count}})</option>
                        </select>
                    </div>
                    <div class="col-1 pl-0"><label>({{groups.length}})</label></div>
                </div>
                <div class="row">
                    <div class="col-4"><label class="mr-1">Test</label></div>
                    <div class="col-7">
                        <select class="custom-select custom-select-sm mr-2" v-model="test" @change="fetch_records">
                            <option :value="null" disabled>Select a test...</option>
                            <option v-for="item in tests" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.doc_count}})</option>
                        </select>
                    </div>
                    <div class="col-1 pl-0"><label>({{tests.length}})</label></div>
                </div>
                <div class="row mt-2 mb-2">
                    <div v-if="fetching_data" class="col-12 text-center status-active">
                        <span>Fetching data...</span>
                        <div class="spinner-border spinner-border-sm ml-auto" role="status" aria-hidden="true"></div>
                    </div>
                    <div v-else-if="processing_data" class="col-12 text-center status-active">
                        <span>Processing data...</span>
                        <div class="spinner-border spinner-border-sm ml-auto" role="status" aria-hidden="true"></div>
                    </div>
                    <div v-else-if="group != '' && test != '' && allow_record_fetch" class="col-12 push-button" @click.stop="fetch_records"><span>Fetch records</span></div>
                    <div v-else class="col-12"><span>&nbsp;</span></div>
                </div>
            </div>            
          </div>

          <!-- Plotting -->
          <div class="d-flex card shadow flex-grow-0 m-0 mr-1 p-1">
            <label class="mr-1 mb-0"><b>Plotting</b></label>
            <div class="instructions" @click="instructions = 'plotting'">
                <img v-if="instructions == 'plotting'" class="icon" src="@/assets/instructions128active.png"/>
                <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>
            <div class="container">
                <div class="row">
                    <div class="col-4"><label class="mr-1">X</label></div>
                    <div class="col-7">
                      <select class="custom-select custom-select-sm mr-2" v-model="x_variable" @change="x_variable_changed">
                        <option value="timestamp">Time</option>
                        <option value="system">System</option>
                        <option value="environment">Environment</option>
                        <option value="software_stack">Software stack</option>
                        <option v-for="item in unfiltered_parameters" :key="item.key" v-bind:value="item.key">{{item.key}}</option>
                      </select>
                    </div>
                    <div class="col-1 pl-0"><label>({{3+unfiltered_parameters.length}})</label></div>
                </div>

                <div class="row">
                    <div class="col-4"><label class="mr-1">Y</label></div>
                    <div class="col-7">
                      <select class="custom-select custom-select-sm mr-2" v-model="y_variable" @change="y_variable_changed">
                        <option v-for="item in variables" :key="item">{{item}}</option>
                      </select>                     
                    </div>
                    <div class="col-1 pl-0"><label>({{variables.length}})</label></div>
                </div>

                <div class="row">
                    <div class="col-4"><label class="mr-1">Color</label></div>
                    <div class="col-7">
                      <select class="custom-select custom-select-sm mr-2" v-model="color_variable" @change="color_variable_changed">
                        <option :value="''">(unspecified)</option>
                        <option value="system">System</option>
                        <option value="environment">Environment</option>
                        <option value="software_stack">Software stack</option>
                        <option v-for="item in unfiltered_parameters" :key="item.key" v-bind:value="item.key">{{item.key}}</option>
                      </select>
                    </div>
                    <div class="col-1 pl-0"><label>({{1+3+unfiltered_parameters.length}})</label></div>
                </div>

                <div class="row">
                    <div class="col-4"><label class="mr-2">Shape</label></div>
                    <div class="col-7">
                      <select class="custom-select custom-select-sm mr-2" v-model="shape_variable" @change="shape_variable_changed">
                        <option :value="''">(unspecified)</option>
                        <option value="system">System</option>
                        <option value="environment">Environment</option>
                        <option value="software_stack">Software stack</option>
                        <option v-for="item in unfiltered_parameters" :key="item.key" v-bind:value="item.key">{{item.key}}</option>
                      </select>
                    </div>
                    <div class="col-1 pl-0"><label>({{1+3+unfiltered_parameters.length}})</label></div>
                </div>

                <div class="row m-1">
                    <div class="d-flex col-12 justify-content-center">
                        <div class="row m-0 p-0">

                             <div :class="{ 'toggle-button-active' : y_nice }" class="ml-1 toggle-button" @click.stop="toggle_y_nice">Nice</div>

                             <div v-if="y_logscale" class="ml-1 disabled-button">&nbsp;</div>
                             <div v-else :class="{ 'toggle-button-active' : y_zero }" class="ml-1 toggle-button" @click.stop="toggle_y_zero">Zero</div>

                             <div v-if="x_variable == 'timestamp'" class="ml-1 disabled-button">&nbsp;</div>
                             <div v-else :class="{ 'toggle-button-active' : y_boxplot }" class="ml-1 toggle-button" @click.stop="toggle_y_boxplot">Box plot</div>

                             <div :class="{ 'toggle-button-active' : y_logscale }" class="ml-1 toggle-button" @click.stop="toggle_y_logscale">Log</div>
                      </div>
                    </div>
                </div>

            </div>
          </div>

          <!-- Filtering -->
          <div class="d-flex card shadow flex-grow-0 m-0 mr-1 p-1">
            <label class="mr-1"><b>Filtering</b></label>
            <div class="instructions" @click="instructions = 'filtering'">
                <img v-if="instructions == 'filtering'" class="icon" src="@/assets/instructions128active.png"/>
                <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>            
            <div class="container">
                <div class="row">
                    <div class="col-4"><label class="mr-1">System</label></div>
                    <div class="col-7">
                      <select v-if="systems.length > 1" class="custom-select custom-select-sm mr-2" v-model="system" @change="system_filter_changed">
                        <option :value="''">*</option>
                        <option v-for="item in systems" :key="item">{{item}}</option>
                      </select>
                      <label v-else>{{systems.length == 1 ? systems[0] : ""}}</label>
                    </div>
                    <div class="col-1 pl-0"><label>({{systems.length}})</label></div>
                </div>

                <div class="row">
                    <div class="col-4"><label class="mr-1">Environment</label></div>
                    <div class="col-7">
                      <select v-if="environments.length > 1" class="custom-select custom-select-sm mr-2" v-model="environment" @change="environment_filter_changed">
                        <option :value="''">*</option>
                        <option v-for="item in environments" :key="item">{{item}}</option>
                      </select>
                      <label v-else>{{environments.length == 1 ? environments[0] : ""}}</label>                        
                    </div>
                    <div class="col-1 pl-0"><label>({{environments.length}})</label></div>
                </div>

                <div class="row">
                    <div class="col-4"><label class="mr-1">Software Stack</label></div>
                    <div class="col-7">
                      <select v-if="software_stacks.length > 1" class="custom-select custom-select-sm mr-2" v-model="software_stack" @change="software_stack_filter_changed">
                        <option :value="''">*</option>
                        <option v-for="item in software_stacks" :key="item">{{item}}</option>
                      </select>
                      <label v-else>{{software_stacks.length == 1 ? software_stacks[0] : ""}}</label>                        
                    </div>
                    <div class="col-1 pl-0"><label>({{software_stacks.length}})</label></div>
                </div>

                <!-- Available parameters are dynamic per test, possibly further reduced by filtering down to a subset. But currently
                we always show all parameters from the unfiltered records, even if some parameters (or parameter values) might not
                be present in the record subset shown. -->
                <div class="row" v-for="parameter in unfiltered_parameters" :key=parameter.key>
                    <div class="col-4"><label class="mr-1">{{parameter.key}}</label></div>
                    <div class="col-7">
                        <select v-if="parameter.values.length > 1 || parameter.has_missing" class="custom-select custom-select-sm mr-2" 
                            :value="selected_parameter_filters.get(parameter.key)" @input="parameter_filter_changed(parameter.key, $event.target.value)" >
                            <option :value="''" v-if="parameter.values.length > 1 || parameter.has_missing">*</option>
                            <option :value="missing" v-if="parameter.has_missing">&lt;missing&gt;</option>
                            <option v-for="paramvalue in parameter.values" :key="paramvalue" :value="paramvalue">{{
                              occurring_parameter_values.has(parameter.key) && occurring_parameter_values.get(parameter.key).includes(paramvalue)
                              ? `${paramvalue}` : `(${paramvalue})` 
                            }}</option>
                            <!-- <option v-for="paramvalue in parameter.values" :key="paramvalue" :value="paramvalue">{{paramvalue}}</option> -->
                        </select>
                        <label v-else>{{parameter.values.length == 1 ? parameter.values[0] : ""}}</label>
                    </div>
                    <div class="col-1 pl-0"><label>({{parameter.values.length}})</label></div>
                </div>
            </div>
          </div>

          <!-- Instructions -->
          <div v-if="instructions != ''" class="d-flex card shadow flex-grow-0 m-0 mr-1 p-2 scroll">
              <label class="mr-1"><b>Help</b>: {{instructions}}</label>
              
                <div v-if="instructions == 'records'">                    
                    <div class="container">
                      <div class="row text-left">
                        <p>This panel shows a number of statistics for the currently loaded test data.</p>
                        <p>In some cases it will be reported here that a number of records was ignored due to containing null or NaN values for the currently selected Y variable.</p>
                      </div>
                    </div>
                </div>
                <div v-else-if="instructions == 'test selection'">
                    <div class="container">
                      <div class="row text-left">
                        <p>The settings in the <i>Test selection</i> panel control which test records are retrieved from the Reframe database.</p>
                        <p><code>Group</code> is the test group to query, <code>Test</code> is the specific test <i>within</i> the selected group. The number listed in parentheses with a group/test entry in the drop-down boxes is the number of available test records. The <code>Study</code> selection can be used to access specific sets of test results.</p>
                        <p>The optional <code>Start date</code> and <code>End date</code> settings can be used to only retrieve records for a specific data range. Both settings specify an inclusive end point on the date range and are in local time.</p>
                        <p>Based on the selection made all test records matching that selection will be retrieved from the database. You can further reduce the data points shown using the Filtering panel.</p>
                        <p>As you might want to set multiple options before querying the database (which can take a few seconds), the only time data is retrieved automatically is when the <code>Test</code> value is changed. For other changes a <code>Fetch records</code> button will be shown after a change is made, which needs to be pressed to retrieve the changed selection of records.</p>
                      </div>
                    </div>
                </div>
                <div v-else-if="instructions == 'plotting'">
                    <div class="container">
                      <div class="row text-left">
                        <p>This panel controls how the loaded data points are plotted in the graph area on the right.</p>

                        <p><b>X</b> determines the variable used on the X axis. <i>Time</i>, <i>Environment</i> and <i>System</i> are always available, but some tests also provide one or more test-specific parameters. When <i>Time</i> is selected the data points will be shown in lines, linking up data points that used the same test configuration (system, environment, parameters, etc). When a variable other than Time is selected each value occurring for that variable will be placed on a specific position on the X axis and individual data points are plotted near this X value (in a so-called "bee-swarm" plot). This type of plot can give an indication of data point distribution.</p>

                        <p><b>Y</b> determines the variable that is plotted on the Y axis. The values available are determined by the performance variables of the data points that are loaded. Note that within the currently loaded dataset the number of data points plotted can be different depending on the Y value chosen, since not all records will have the same performance variables set.</p>

                        <p>The <b>Log</b> option can be enabled to use a logarithmic scale in Y instead of a linear one.</p>

                        <p>The <b>Nice</b> option is enabled by default and expands the Y value range shown to nice round numbers. When disabled, the actual value range covers the actual data range (but also see Zero below).</p>

                        <p>The <b>Zero</b> option can be enabled to force the minimum value shown on the Y axis to be zero. Note that enabling logarithmic scale will disable the Zero option.</p> 

                        <p>When an X value other than Time is selected the option <b>Box plot</b> can be used to show overall data point statistics instead of the individual points, in the form of minimum-Q1-median-Q3-maximum.</p>

                        <p>The <b>Color</b> selection controls which variable is used to color data points and lines. Note that we use a consistent color mapping for System and Environment values (e.g. values for <code>snellius:gpu</code> are always shown using the same green color).</p>

                        <p>The <b>Shape</b> selection controls which variable is used to for data point symbols (circle, diamond, etc).</p>
                      </div>
                    </div>
                </div>
                <div v-else-if="instructions == 'filtering'">
                    <div class="container">
                      <div class="row text-left">
                        <p>The selections in this panel can be used to focus on a specific subset of the loaded data points, filtering out data points not matching the selected filter options.</p>

                        <p>Filter options for <i>System</i>, <i>Environment</i> and <i>Software Stack</i> are always available, while additional options are determined by the available test parameters on the records loaded.</p>

                        <p>When a filter option is set to <code>*</code> it means that data points are not filtered on that parameter. Otherwise, only data points matching the specific value selected are included. The filter options set are combined in a logical AND-based fashion. A special selection is <code>&lt;missing&gt;</code>, which filters on records missing a value for that parameter.</p>

                        <p>The number right of the selection drop-down boxes shows the number of values present for that test parameter. In case only a single value is present the value will be shown as text directly, without a selection drop-down.</p>

                        <p>A value listed in a drop-down box in parentheses, e.g. <code>(1024)</code>, indicates that in the currently displayed data that value does not occur for the parameter (but it does occur in the complete dataset loaded). This situation can occur when filtering the initially retrieved data down to a subset.</p>
                      </div>
                    </div>
                </div>
                <div v-else-if="instructions == 'graph'">
                    <div class="container">
                      <div class="row text-left">
                        <p>The graph shown in this panel shows the data points loaded (and possibly filtered) and is controlled by the options selected in the panels on the left.</p>

                        <p>You can <b>hover</b> over each data point to show more underlying data, such as exact timestamp and Y value, the Reframe testcase ID, but also all the test-specific parameter values.</p>

                        <p>The <b>gray zoom bars</b> shown to the left and bottom of the graph can be used to control what part of the full X and Y domain is shown. The handles at the end points of the bars can be dragged to specify the upper/lower value of the range to show (⭤ mouse cursor). The area between the handles can be used to drag the currently selected range as a whole (hand mouse cursor). To reset a zoom bar to the full value extent click anywhere in the light gray area outside of the zoom bar (+ mouse cursor).</p>
                      </div>
                    </div>
                </div>
              
              <div class="text-center">
                <button class="btn btn-sm btn-secondary w-0 m-0 mt-2" style="width:70px;" @click="instructions = ''">Close</button>
              </div>
          </div>

          <!--div id="clipboard" class="d-flex card shadow m-1 p-0">
            <a :href="$options.api_server + clipboard_path">{{clipboard_path}}</a>
          </div-->
      </div>

      <!-- 2nd column: main plot -->
      <div class="d-flex flex-column justify-content-start flex-grow-1 w-100 m-0 p-0 col-9">

        <div id='plot-container' class="d-flex card shadow flex-grow-1 m-0 p-1">
            <!-- re-enable help for plot at some point -->
            <!--<div class="instructions" @click="instructions = 'graph'">
              <img v-if="instructions == 'graph'" class="icon" src="@/assets/instructions128active.png"/>
              <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>-->
            <canvas id='plot-canvas' class='plot-canvas' width=256 height=256 tabindex='0' style="border:1px solid #000000;"></canvas>
        </div>

        <div class="d-flex card shadow flex-grow-0 m-0 mt-1 p-1">
        </div>

      </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, ComputedRef, onMounted, toRaw } from 'vue';
import * as d3 from "d3";
import { saveAs } from "file-saver";
import { useStore } from 'vuex';
import { ReframeItem,  ReframeStudy, Record, ParameterConfig } from '../store/modules/ReframeModule'
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
//import timezone from 'dayjs/plugin/timezone';

// Enable UTC plugin
dayjs.extend(utc);
//dayjs.extend(timezone);
//console.log('User timezone (guess)', dayjs.tz.guess());

export default defineComponent({
  name: 'ReframeDashboard',

  setup(){
    // Can't directly plot zero when in log-scale, so substitute a really
    // small value.
    const LOGSCALE_ZERO = 1e-6;
    // Sentinel value to indicate a missing test parameter on a record.
    // This isn't entirely optimal, as there is a very small chance this
    // is used as a valid value.
    const MISSING = "<missing>";
    const FAILED = "<failed>";
    // Used as Y value for segments of test records that all failed (and so
    // no sensible Y performance value is available)
    const FAILED_Y_VALUE = LOGSCALE_ZERO;

    const store = useStore()
    const groups : ComputedRef<Array<ReframeItem>> = computed(()=>store.state.reframe.groups)
    const tests : ComputedRef<Array<ReframeItem>> = computed(()=>store.state.reframe.tests)
    const fetching_data = computed(()=>store.state.reframe.fetchingData)
    const fetched_records : ComputedRef<Array<Record>> = computed(()=>store.state.reframe.currentRecords)
    const systems : ComputedRef<Array<string>> = computed(()=>store.state.reframe.systems)
    const environments : ComputedRef<Array<string>> = computed(()=>store.state.reframe.environments)
    const software_stacks : ComputedRef<Array<string>> = computed(()=>store.state.reframe.software_stacks)
    const studies : ComputedRef<Array<ReframeStudy>> = computed(()=>store.state.reframe.studies)
    const variables : ComputedRef<Array<string>> = computed(()=>store.state.reframe.variables)
    // The set of parameters that occurs in at least one record, including the values occurring for them. 
    // Some records might not have all of these parameters set. 
    const unfiltered_parameters : ComputedRef<Array<ParameterConfig>> = computed(()=>store.state.reframe.parameters)
    // The set of parameters that occurs at least once in *a filtered* record.
    // Some filtered records might not have all of these parameters set.
    const filtered_parameters = ref([]);
    const num_matching_records = ref(0);
    const num_failed_records = ref(0);
    const num_filtered_records = ref(0);
    const num_ignored_records = ref(0);
    const processing_data = ref(false);
    const allow_record_fetch = ref(false);
    const group = ref('')
    const test = ref('')
    const start_date = ref('')
    const end_date = ref('')
    const system = ref('')
    const environment = ref('')
    const software_stack = ref('production')
    const study = ref('default')
    const y_variable = ref('')
    const y_unit = ref('');
    const x_variable = ref('timestamp')
    const y_logscale = ref(false)
    const y_zero = ref(false)
    const y_nice = ref(true)
    const y_boxplot = ref(false)
    const color_variable = ref('system')
    const shape_variable = ref('environment')
    const selected_parameter_filters = ref(new Map<string,any>());
    const instructions = ref("");
    const missing = ref(MISSING);

    // Plot is the full area of the SVG, including axes, ticks and labels, title and subtitle, legends.
    // Graph is the actual graphical elements, i.e. lines or dots.

    let PLOT_WIDTH = 1280;    // Should match #x/y-zoom
    let PLOT_HEIGHT = 600;    // idem

    const PLOT_MARGIN_TOP = 50;
    const PLOT_MARGIN_BOTTOM = 80;
    const PLOT_MARGIN_LEFT = 100;
    const PLOT_MARGIN_RIGHT = 220;

    let GRAPH_WIDTH = PLOT_WIDTH - PLOT_MARGIN_LEFT - PLOT_MARGIN_RIGHT;
    let GRAPH_HEIGHT = PLOT_HEIGHT - PLOT_MARGIN_BOTTOM - PLOT_MARGIN_TOP;

    // Well-defined (and fixed) colors per system node type and environment, for consistency and easy interpretation
    // XXX remove snellius:thin when DB is updated to use snellius:rome only
    const SYSTEM_TYPE_ORDER = [
        'snellius:thin', 'snellius:rome', 'snellius:genoa',
        'snellius:fat',
        'snellius:gpu', 'snellius:gpu_a100', 'snellius:gpu_h100',
        'snellius:himem_4tb', 'snellius:himem_8tb',
        'lumi:standard'];
    const SYSTEM_TYPE_COLORS = [
        '#377eb8', '#377eb8', '#00cbcc',
        '#984ea3',
        '#049000', '#049000', '#19e81b',
        '#ff8000', '#e41a1c',
        '#da008c'];
    // XXX handle colors for other types of data, not present in the list

    const ENVIRONMENT_TYPE_ORDER = ['eb-foss', 'eb-intel', 'eb-foss-mpi', 'eb-intel-mpi'];
    // XXX assumes we won't plot eb-foss and eb-foss-mpi in the same graph, as they use the same color
    const ENVIRONMENT_TYPE_COLORS = ['#5cb200', '#0068b5', '#5cb200', '#0068b5'];
    // XXX handle other environments, if any

    const SOFTWARE_STACK_ORDER = ['production', '2021', '2022', '2023', '2024'];
    const SOFTWARE_STACK_COLORS = ['#e41a1c', '#377eb8', '#00cba1', '#984ea3', '#05a400']

    const MISSING_COLOR = '#ff00ff';

    // Symbol markers for data points.
    // We define a few ourselves, as we need symbols that can be drawn using
    // fill only. Some of D3's symbols can only be drawn using stroking,
    // see https://d3js.org/d3-shape/symbol#symbolsFill
    // and https://d3js.org/d3-shape/symbol#symbolsStroke

    function symbol_triangle_down(size)
    {
        const SQRT3 = Math.sqrt(3);
        const y = -Math.sqrt(size / (SQRT3 * 3));
        return function() { return `M 0,${-y*2} L ${-SQRT3*y},${y} L ${SQRT3*y},${y} Z` };
    }

    function symbol_triangle_left(size)
    {
        const SQRT3 = Math.sqrt(3);
        const x = -Math.sqrt(size / (SQRT3 * 3));
        return function() { return `M ${x*2},0 L ${-x},${-SQRT3*x} L ${-x},${SQRT3*x} Z` };
    }

    function symbol_triangle_right(size)
    {
        const SQRT3 = Math.sqrt(3);
        const x = -Math.sqrt(size / (SQRT3 * 3));
        return function() { return `M ${-x*2},0 L ${x},${-SQRT3*x} L ${x},${SQRT3*x} Z` };
    }

    const SYMBOL_SIZE = 60; // Area in square pixels

    const SYMBOL_ORDER = [
        d3.symbol().type(d3.symbolCircle).size(SYMBOL_SIZE),
        d3.symbol().type(d3.symbolTriangle).size(SYMBOL_SIZE),  // Triangle up
        d3.symbol().type(d3.symbolCross).size(SYMBOL_SIZE),
        d3.symbol().type(d3.symbolSquare).size(SYMBOL_SIZE),
        d3.symbol().type(d3.symbolDiamond).size(SYMBOL_SIZE),
        d3.symbol().type(d3.symbolStar).size(SYMBOL_SIZE),
        symbol_triangle_down(SYMBOL_SIZE),
        d3.symbol().type(d3.symbolWye).size(SYMBOL_SIZE),
        d3.symbol().type(d3.symbolDiamond2).size(SYMBOL_SIZE),
        symbol_triangle_left(SYMBOL_SIZE),
        symbol_triangle_right(SYMBOL_SIZE),
    ];

    function symbol_circle2(size)
    {
        const R = Math.sqrt(size / Math.PI);
        return function(ctx, fill=true) {
            ctx.beginPath();
            ctx.arc(0, 0, R, 0, 2*Math.PI);
            fill ? ctx.fill() : ctx.stroke();
        }
    }

    function symbol_triangle_up2(size)
    {
        const SQRT3 = Math.sqrt(3);
        const y = -Math.sqrt(size / (SQRT3 * 3));
        return function(ctx, fill=true) {
            ctx.beginPath();
            ctx.moveTo(0, y*2);
            ctx.lineTo(-SQRT3*y, -y);
            ctx.lineTo(SQRT3*y, -y);
            ctx.closePath();
            fill ? ctx.fill() : ctx.stroke();
        };
    }

    function symbol_triangle_down2(size)
    {
        const SQRT3 = Math.sqrt(3);
        const y = -Math.sqrt(size / (SQRT3 * 3));
        return function(ctx, fill=true) {
            ctx.beginPath();
            ctx.moveTo(0, -y*2);
            ctx.lineTo(-SQRT3*y, y);
            ctx.lineTo(SQRT3*y, y);
            ctx.closePath();
            fill ? ctx.fill() : ctx.stroke();
        };
    }

    function symbol_triangle_left2(size)
    {
        const SQRT3 = Math.sqrt(3);
        const x = -Math.sqrt(size / (SQRT3 * 3));
        return function(ctx, fill=true) {
            ctx.beginPath();
            ctx.moveTo(-x*2, 0);
            ctx.lineTo(x, -SQRT3*x);
            ctx.lineTo(x, SQRT3*x);
            ctx.closePath();
            fill ? ctx.fill() : ctx.stroke();
        };
    }

    function symbol_triangle_right2(size)
    {
        const SQRT3 = Math.sqrt(3);
        const x = -Math.sqrt(size / (SQRT3 * 3));
        return function(ctx, fill=true) {
            ctx.beginPath();
            ctx.moveTo(x*2, 0);
            ctx.lineTo(-x, -SQRT3*x);
            ctx.lineTo(-x, SQRT3*x);
            ctx.closePath();
            fill ? ctx.fill() : ctx.stroke();
        };
    }

    let symbol_generator_map2 = {};

    const SYMBOL_ORDER2 = [
        symbol_circle2(SYMBOL_SIZE),
        symbol_triangle_up2(SYMBOL_SIZE),
        // cross (plus)
        // square
        // thin diamond
        // star
        symbol_triangle_down2(SYMBOL_SIZE),
        // asterisk
        // wye
        // diamond2
        symbol_triangle_left2(SYMBOL_SIZE),
        symbol_triangle_right2(SYMBOL_SIZE),
    ];

    function draw_fail_symbol(ctx)
    {
        const L = 14;
        const W = 2.5;

        ctx.rotate(Math.PI/4);
        ctx.beginPath();
        ctx.rect(-L/2, -W/2, L, W);
        ctx.fill();

        ctx.rotate(Math.PI/2);
        ctx.beginPath();
        ctx.rect(-L/2, -W/2, L, W);
        ctx.fill();
    }

    let fail_symbol;
    {
        // d3.symbolX only works with stroking, which we don't want, as we're already using that for highlighting
        // Use a custom path, defined as two filled rectangles rotated 45 degrees, i.e. "x"
        const R = 7;
        const W = 2.5;
        const r = R / Math.sqrt(2);
        const w = W / Math.sqrt(2);
        fail_symbol = `M ${-r+w/2},${-r-w/2} l ${-w},${w} l ${2*r},${2*r} l ${w},${-w} l ${-2*r},${-2*r} Z
            M ${r-w/2},${-r-w/2} l ${-2*r},${2*r} l ${w},${w} l ${2*r},${-2*r} l ${-w},${-w} Z`;
    }


    const legend_item_height = 24;
    const legend_color_block_width = 16;
    const legend_color_block_height = 5;
    //const legend_symbol_size = 16;

    let color_legend_entries = [];

    // XXX perhaps make API serve types in the results. As the DB records do not store
    // types we can only derive those from parameter names.
    const INT_PARAMETERS = [
        'array_size', 'arraysize',
        'gpn',
        'messagesize', 
        'N', 'n_cores', 'n_gpus', 'n_processes', 'num_subdomains', 'nnodes',
        'omp_threads',
        'ppn',
        'size', 'streams'
    ];

    let title = "", subtitle = "";

    let filtered_records = [];
    // Parameters actually occurring in the filtered records, including their values
    let occurring_parameter_values = new Map<string,any>();

    let overall_time_extent = [0,0];
    let overall_x_categories = [];
    let overall_value_extent = [0,0];

    // Current plot domain (might be zoomed)
    let x_domain = [...overall_time_extent];
    let y_domain = [...overall_value_extent];

    // Unzoomed
    let full_x_domain = [...x_domain];
    let full_y_domain = [...y_domain];

    let x_range_time = [PLOT_MARGIN_LEFT, PLOT_WIDTH - PLOT_MARGIN_RIGHT];    // [left, right]
    let x_range_category;   // Depends on number of categories
    let y_range = [PLOT_HEIGHT - PLOT_MARGIN_BOTTOM, PLOT_MARGIN_TOP];        // [bottom, top]

    // Helper functions to access the correct attribute during plotting
    let x_func = null;
    let color_func = null;
    let shape_func = null;

    // X and Y scales
    let x_type : any = d3.scaleTime;
    let y_type : any = d3.scaleLinear;
    let x_scale = x_type([0,1], x_range_time);
    let y_scale = y_type([0,1], y_range);
    let brush_x_scale = x_type([0,1], x_range_time);
    let brush_y_scale = y_type([0,1], y_range);
    let brush_x = null, brush_y = null;
    let g_brush_x = null, g_brush_y = null;
    let g_brush_x_background_rect = null;
    let g_brush_y_background_rect = null;

    let plot_container = null;
    let plot_canvas = null;
    let plot_context = null;
    let main_svg = null;
    let clippath_rect = null;
    let title_text = null, subtitle_text = null;
    let x_label_text = null, y_label_text = null;

    let x_axis = null, y_axis = null;
    let g_xaxis = null, g_yaxis = null;
    let lines_group = null;
    let markers_group = null;
    let stats_group = null;
    let legend_group = null;
    let tooltip_div = null;

    let brush_x_left_label = null, brush_x_right_label = null;
    let brush_y_low_label = null, brush_y_high_label = null;
    const brush_time_format = d3.timeFormat('%d/%m/%y %H:%M');
    const brush_y_format = new Intl.NumberFormat('en-US');      // 1,000,000.123

    let color_categories = [];
    let shape_categories = [];

    /*
    function clear_plot()
    {
        console.log('clear_plot()');
        store.dispatch(`reframe/clear_records`)
        num_matching_records.value = num_ignored_records.value = num_filtered_records.value = 0;
        filtered_records = [];
        filtered_parameters.value = [];
        color_categories = [];
        shape_categories = [];
        reset_x_zoom();
        reset_y_zoom();
        update_plot(true);
    }
    */

    function protected_y_scale(v)
    {
        if (y_logscale.value && v == 0)
            return y_scale(LOGSCALE_ZERO);

        return y_scale(v);
    }

    function study_changed()
    {
        store.dispatch(`reframe/get_groups`, {'study':study.value})
        group.value = '';
        test.value = '';
        allow_record_fetch.value = true;
    }

    function group_changed()
    {
        store.dispatch(`reframe/get_tests`, {'study':study.value, 'group':group.value})
        test.value = '';
        canvas_draw_plot(new Map(), []);
    }

    function start_date_cleared()
    {
        start_date.value = '';
        allow_record_fetch.value = true;
    }

    function end_date_cleared()
    {
        end_date.value = '';
        allow_record_fetch.value = true;
    }

    function last_period(days)
    {
        let start = dayjs().subtract(days, 'day');
        start_date.value = start.format('YYYY-MM-DD');
        end_date.value = '';
        allow_record_fetch.value = true;
    }

    function fetch_records()
    {
        // Convert start/end date in local YYYY-MM-DD into a UTC datetime value
        let min_timestamp = '';
        let max_timestamp = '';

        if (start_date.value != '')
        {
            let sd_local = dayjs(start_date.value+'T00:00:00.000');
            let sd_utc = sd_local.utc();
            min_timestamp = sd_utc.format();
        }

        if (end_date.value != '')
        {
            let sd_local = dayjs(end_date.value+'T23:59:59.999');
            let sd_utc = sd_local.utc();
            max_timestamp = sd_utc.format();
        }

        // Get records for the chosen selection
        let selection = {
            'group': group.value, 'test': test.value, 'study': study.value,
            'min_timestamp': min_timestamp, 'max_timestamp': max_timestamp
        };

        allow_record_fetch.value = false;

        store.dispatch(`reframe/get_parameters`, selection).then(()=>
        {
            store.dispatch(`reframe/get_software_stacks`, selection).then(()=>
            {
                console.log(new Date(), 'dispatching reframe/get_record_aggregation');
                store.dispatch(`reframe/get_record_aggregation`, selection).then(()=>
                {
                    console.log(new Date(), `Fetched ${fetched_records.value.length} records`);
                    process_fetched_records();
                });
            });
        });
    }

    function process_fetched_records()
    {
        console.log(new Date(), 'process_fetched_records()');

        // Propagate performance variables and test parameters onto their records,
        // with pv_ respectively tp_ prefix. This makes it easier to use those values
        // for plotting, not having to search the array of sub-records they're in.

        let occurring_performance_variables = new Set();
        let occurring_test_parameters = new Set();

        fetched_records.value.forEach(r => {
            r.performance_variables.forEach(pv => {
                r["pv_"+pv.name] = pv.value;
                occurring_performance_variables.add(pv.name);
            });
            r.test_parameters.forEach(tp => {
                r["tp_"+tp.name] = tp.value;
                occurring_test_parameters.add(tp.name);
            });
        });

        console.log('occurring_performance_variables', occurring_performance_variables);
        console.log('occurring_test_parameters', occurring_test_parameters);

        // Flag missing performance variables and test parameters on records without them

        fetched_records.value.forEach(r => {
            occurring_performance_variables.forEach(pv => {
                const pv_name = "pv_"+pv;
                if (!(pv_name in r))
                {
                    r.performance_variables.push({
                        'name': pv as string, 'value': MISSING, 'unit': null, 'reference': null, 'thres_lower': null, 'thres_upper': null
                    });
                    r[pv_name] = MISSING;
                }
            });
            occurring_test_parameters.forEach(tp => {
                const tp_name = "tp_"+tp;
                if (!(tp_name in r))
                {
                    r.test_parameters.push({
                        'name': tp as string, 'value': MISSING
                    });
                    r[tp_name] = MISSING;
                }
            });
        });

        // Reset current plot selection
        // Keep values the same, if possible

        // X variable
        let x_var_set = false;
        if (x_variable.value != '')
        {
            if (!["timestamp", "system", "environment", "software_stack"].includes(x_variable.value))
            {
                // Current X variable was set to a parameter. Check if it that one is present in the
                // newly loaded dataset
                if (unfiltered_parameters.value.find((e) => e.key == x_variable.value))
                    x_var_set = true;
            }
            else
                x_var_set = true;
        }

        if (!x_var_set)
            x_variable.value = "timestamp";

        // Y variable
        console.log('variables', variables.value)

        let y_var_set = false;

        if (y_variable.value != '')
        {
            // Try to keep Y variable the same
            if (variables.value.includes(y_variable.value))
            {
                // Can keep Y variable the same
                y_var_set = true;
            }
        }

        if (!y_var_set)
        {
            // Default Y value. If available, pick first variable that's not a time_... one.
            // If no such variable is available, pick time_run. Otherwise, pick first.
            if (variables.value.includes("time_run"))
                y_variable.value = "time_run";
            else
                y_variable.value = variables.value[0];

            variables.value.every(v => {
                if (!v.startsWith("time_"))
                {
                    y_variable.value = v;
                    return false;
                }
                return true;
            });
        }

        // Color variable
        if (color_variable.value != '')
        {
            if (!["timestamp", "system", "environment", "software_stack"].includes(color_variable.value))
            {
                // Current color variable was set to a parameter. Check if it that one is present in the
                // newly loaded dataset, if not, reset.
                if (!unfiltered_parameters.value.find((e) => e.key == color_variable.value))
                    color_variable.value = "system";
            }
        }
        // else: leave on unspecified

        // Shape variable
        if (shape_variable.value != '')
        {
            if (!["timestamp", "system", "environment", "software_stack"].includes(shape_variable.value))
            {
                // Current shape variable was set to a parameter. Check if it that one is present in the
                // newly loaded dataset, if not, reset.
                if (!unfiltered_parameters.value.find((e) => e.key == shape_variable.value))
                    shape_variable.value = "environment";
            }
        }
        // else: leave on unspecified

        //
        // Reset current filters.
        // Keep values if possible
        //

        if (system.value != '')
        {
            if (!systems.value.includes(system.value))
                system.value = '';
            else if (systems.value.length == 1)
                system.value = systems.value[0];
        }
        // else: leave on ''

        if (environment.value != '')
        {
            if (!environments.value.includes(environment.value))
                environment.value = '';
            else if (environments.value.length == 1)
                environment.value = environments.value[0];
        }
        // else: leave on ''

        if (software_stack.value != '' && software_stack.value != 'production')
        {
            if (!software_stacks.value.includes(software_stack.value))
            {
                if (study.value == 'default')
                    software_stack.value = 'production';
                else
                    software_stack.value = '';
            }
            else if (software_stacks.value.length == 1)
                software_stack.value = environments.value[0];
        }
        // else: leave on '' or 'production'

        // Set up test parameter filters.
        // A value of '' means any value (i.e. '*' in the UI)

        console.log('selected_parameter_filters (before removing non-present parameters)', selected_parameter_filters.value);

        // Remove filtered parameters that are currently set, but that
        // are not present in the newly loaded data
        let filters_to_delete = new Set<string>(selected_parameter_filters.value.keys());
        unfiltered_parameters.value.forEach(parameter => {
            filters_to_delete.delete(parameter.key);
        });
        filters_to_delete.forEach(pname => {
            console.log(`removing currently set filter on "${pname}", as parameter isn't present anymore`);
            selected_parameter_filters.value.delete(pname);
        });

        console.log('unfiltered_parameters', unfiltered_parameters.value);
        console.log('selected_parameter_filters (after removing non-present parameters)', selected_parameter_filters.value);

        unfiltered_parameters.value.forEach(parameter => {

            let value_set = false;
            if (selected_parameter_filters.value.has(parameter.key))
            {
                const current_value = selected_parameter_filters.value.get(parameter.key);
                console.log(`current value for ${parameter.key} is "${current_value}"`);
                if (
                    (current_value == MISSING && parameter.has_missing)
                    ||
                    (parameter.values.includes(current_value))
                   )
                {
                    value_set = true;
                }
            }

            if (!value_set)
            {
                // Select default parameter filter value
                if (parameter.values.length == 1 && !parameter.has_missing)
                {
                    // Select single entry (first)
                    selected_parameter_filters.value.set(parameter.key, parameter.values[0]);
                    console.info(`Parameter ${parameter.key} only has a single value ${parameter.values[0]}`);
                }
                else if (parameter.values.length > 1 || parameter.has_missing)
                {
                    // Select all entry (*)
                    selected_parameter_filters.value.set(parameter.key, '');
                }
                else
                    console.warn(`Parameter ${parameter.key} does not list any values`);
            }
        });

        // XXX user might want to keep zoom
        reset_x_zoom();
        reset_y_zoom();

        // Update the plot
        update_plot(true);
    }

    function sorted_unique_attribute(records, attribute)
    {
        let set = new Set();
        let have_missing = false;

        records.forEach((r) => {
            if (attribute in r)
            {
                const value = toRaw(r[attribute]);
                if (value != MISSING)
                    set.add(value);
                else
                    have_missing = true;
            }
            else
                console.warn(`Attribute ${attribute} not defined on record ${r}, shouldn't happen!`);
        });

        //console.log(set);

        let res = [...set].sort();

        // Put missing at the end
        if (have_missing)
            res.push(MISSING);

        console.log('sorted_unique_attribute(..., ', attribute, ') -> ', res);
        return res;
    }

    // Filter data, based on user selection (X selection, Y selection, filters)
    function filter_data()
    {
        let t0 = Date.now();

        console.log(new Date(), 'filter_data()');
        processing_data.value = true;

        // Keep only records for the selected Y value
        console.log('current fetched data', fetched_records.value)
        console.log(`filtering ${fetched_records.value.length} records on variable "${y_variable.value}"`)

        let matching_records = [];
        let matching_variable_count = 0;
        let null_nan_count = 0;
        let failed_count = 0;

        fetched_records.value.forEach((r) => {
            if (r.result == "success")
            {
                r.performance_variables.every((pv) => {
                    if (pv.name == y_variable.value)
                    {
                        if (pv.value != null && !isNaN(pv.value))
                        {
                            // Propagate Y value on to record, for use during plotting
                            r.pv_value = pv.value;
                            r.pv_unit = pv.unit;
                            matching_records.push(toRaw(r));
                            matching_variable_count++;
                        }
                        else
                        {
                            // Ignore records with null or NaN values
                            null_nan_count++;
                        }

                        return false;
                    }
                    return true;
                })
            }
            else
            {
                // Mark value as failed, will update later to nearest value from successful run
                r.pv_value = FAILED;
                r.pv_unit = "unitless";
                matching_records.push(toRaw(r));
                failed_count++;
            }                
        });

        console.log(`${matching_variable_count} records for variable ${y_variable.value}, ${null_nan_count} null/NaN ignored, plus ${failed_count} failed`);
        console.log(matching_records);

        // Filter on parameter values chosen, if any
        let parameter_value_filters = [];

        if (system.value != '')
        {
            console.log(`filtering on system equal to "${system.value}"`);
            parameter_value_filters.push(r => r.system == toRaw(system.value));
        }

        if (environment.value != '')
        {
            console.log(`filtering on environment equal to "${environment.value}"`);
            parameter_value_filters.push(r => r.environment == toRaw(environment.value));
        }

        if (software_stack.value !== '')
        {
            console.log(`filtering on software_stack equal to "${software_stack.value}"`);
            if (software_stack.value == "production") {
                parameter_value_filters.push(r => r.is_production_software_stack);
            }
            else {
                parameter_value_filters.push(r => r.software_stack == toRaw(software_stack.value));
            }
        }

        console.log('selected_parameter_filters', selected_parameter_filters.value);

        selected_parameter_filters.value.forEach((param_value, param_name) =>
        {
            if (param_value != '')
            {
                console.log(`selected test parameter value for ${param_name}: ${param_value}`);
                console.log(`filtering on test parameter '${toRaw(param_name)}' equal to ${toRaw(param_value)}`);
                parameter_value_filters.push(r => r["tp_"+toRaw(param_name)] == toRaw(param_value));
            }
        });

        filtered_records = matching_records;

        function all_true(r) {
            return !parameter_value_filters.some(f => !f(r));
        }

        if (parameter_value_filters.length > 0)
        {
            console.log('filtering on chosen parameter values');
            filtered_records = matching_records.filter(r => all_true(r));
            console.log(`${filtered_records.length} records left`);
        }

        console.log('filtered_records', filtered_records);

        // At this point we have a subset of records left, due to the selected filters having
        // been applied above, and records with null/NaN values left out

        num_matching_records.value = matching_variable_count;
        num_failed_records.value = failed_count;
        num_ignored_records.value = null_nan_count;
        num_filtered_records.value = filtered_records.length;

        // Determine value unit by looking at the first and last filtered records (assumes unit is consistent over all records)
        if (num_filtered_records.value)
        {
            let unit = filtered_records[0].pv_unit;
            if (unit == "unitless")
                unit = filtered_records[filtered_records.length-1].pv_unit;
            y_unit.value = unit;
        }
        else
            y_unit.value = '(none)';

        // Gather which parameters are present in the filtered records and have a non-null value
        let temp = new Map<string, any>();
        filtered_records.forEach(record =>
        {
            record.test_parameters.forEach(tp => {
                if (tp.value != null) {
                    if (temp.has(tp.name))
                        temp.get(tp.name).add(tp.value);
                    else
                        temp.set(tp.name, new Set([tp.value]));
                } else
                    console.log(`Record ${record.id} parameter ${tp.name} has value null, ignoring parameter value`);
            })
        });
        occurring_parameter_values.clear();
        temp.forEach((pvalues,pname) => {
          occurring_parameter_values.set(pname, Array.from(pvalues));
        });
        console.log('occurring_parameter_values', occurring_parameter_values);

        console.log('unfiltered_parameters', unfiltered_parameters.value);
        let fp = [];
        unfiltered_parameters.value.forEach(p => {
            if (occurring_parameter_values.has(p.key))
                fp.push(p);
        });
        filtered_parameters.value = fp;
        console.log('filtered_parameters', filtered_parameters.value);

        // Extents

        overall_time_extent = d3.extent(filtered_records.map(r => r.timestamp));
        console.log('overall time extent', overall_time_extent);

        console.log(`X variable is ${x_variable.value}`)
        if (x_variable.value != "timestamp")
        {
            if (x_variable.value == "system")
            {
                // Order categories by the fixed system type order
                overall_x_categories = sorted_unique_attribute(filtered_records, "system");
                overall_x_categories.sort((a,b) => SYSTEM_TYPE_ORDER.indexOf(a) - SYSTEM_TYPE_ORDER.indexOf(b));
                x_func = r => r.system;
            }
            else if (x_variable.value == "environment")
            {
                // Order categories by the fixed environment type order
                overall_x_categories = sorted_unique_attribute(filtered_records, "environment");
                overall_x_categories.sort((a,b) => ENVIRONMENT_TYPE_ORDER.indexOf(a) - ENVIRONMENT_TYPE_ORDER.indexOf(b));
                x_func = r => r.environment;
            }
            else if (x_variable.value == "software_stack")
            {
                // Order categories by the fixed software stack order
                overall_x_categories = sorted_unique_attribute(filtered_records, "software_stack");
                overall_x_categories.sort((a,b) => SOFTWARE_STACK_ORDER.indexOf(a) - SOFTWARE_STACK_ORDER.indexOf(b));
                x_func = r => r.software_stack;
            }
            else
            {
                // Order by value
                overall_x_categories = sorted_unique_attribute(filtered_records, "tp_"+x_variable.value);
                // Why oh why, javascript, do you sort alphabetically by default...
                if (INT_PARAMETERS.includes(x_variable.value))
                    overall_x_categories.sort((a,b) => a-b);
                x_func = r => r["tp_"+x_variable.value];
            }

            console.log('overall_x_categories', overall_x_categories);
        } else
            x_func = r => r.timestamp;

        overall_value_extent = d3.extent(filtered_records.map(r => r.pv_value == FAILED ? FAILED_Y_VALUE : +r.pv_value));
        console.log('overall value extent', overall_value_extent);

        // Determine color and shape categories

        console.log(`color_variable "${color_variable.value}"`);

        if (color_variable.value == "system")
        {
            // Order categories by the fixed system type order
            color_categories = sorted_unique_attribute(filtered_records, "system");
            color_categories.sort((a,b) => SYSTEM_TYPE_ORDER.indexOf(a) - SYSTEM_TYPE_ORDER.indexOf(b));
            color_func = r => r.system;
        }
        else if (color_variable.value == "environment")
        {
            color_categories = sorted_unique_attribute(filtered_records, "environment");
            color_categories.sort((a,b) => ENVIRONMENT_TYPE_ORDER.indexOf(a) - ENVIRONMENT_TYPE_ORDER.indexOf(b));
            color_func = r => r.environment;
        }
        else if (color_variable.value == "software_stack")
        {
            color_categories = sorted_unique_attribute(filtered_records, "software_stack");
            color_categories.sort((a,b) => SOFTWARE_STACK_ORDER.indexOf(a) - SOFTWARE_STACK_ORDER.indexOf(b));
            color_func = r => r.software_stack;
        }
        else if (color_variable.value != '')
        {
            // Order by value
            color_categories = sorted_unique_attribute(filtered_records, "tp_"+color_variable.value);
            if (INT_PARAMETERS.includes(color_variable.value))
                color_categories.sort((a,b) => a-b);
            color_func = r => r["tp_"+color_variable.value];
        }
        else
        {
            // Unspecified
            color_categories = ["(unspecified)"];
            color_func = r => "(unspecified)";
        }

        console.log('color categories', color_categories);

        console.log(`shape_variable "${shape_variable.value}"`);

        // XXX asserts len(shape_occurring_values) <= len(SYMBOL_ORDER), etc
        if (shape_variable.value == "system")
        {
            shape_categories = sorted_unique_attribute(filtered_records, shape_variable.value);
            shape_func = r => r.system;
        }
        else if (shape_variable.value == "environment")
        {
            shape_categories = sorted_unique_attribute(filtered_records, shape_variable.value);
            shape_func = r => r.environment;
        }
        else if (shape_variable.value == "software_stack")
        {
            shape_categories = sorted_unique_attribute(filtered_records, shape_variable.value);
            shape_func = r => r.software_stack;
        }
        else if (shape_variable.value != '')
        {
            // Order by value
            shape_categories = sorted_unique_attribute(filtered_records, "tp_"+shape_variable.value);
            if (INT_PARAMETERS.includes(shape_variable.value))
                shape_categories.sort((a,b) => a-b);
            shape_func = r => r["tp_"+shape_variable.value];
        }
        else
        {
            // Unspecified
            shape_categories = ["(unspecified)"];
            shape_func = r => "(unspecified)";
        }
        
        console.log('shape categories', shape_categories);
        if (shape_categories.length > SYMBOL_ORDER.length)
            console.warn(`More shape categories (${shape_categories.length}) than symbols (${SYMBOL_ORDER.length})! Will use shapes more than once.`);

        processing_data.value = false;

        let tdiff = Date.now() - t0;
        console.log(`filter_data() done in ${tdiff} ms`);
    }

    // Create the D3 elements that make up the plot. These will get updated with
    // actual data later.
    function setup_plot()
    {
        console.log('setup_plot()');

/*        plot_container
            .attr("width", PLOT_WIDTH)
            .attr("height", PLOT_HEIGHT)
            ;
*/
        // Main svg holding the plot
        main_svg
            .attr("width", PLOT_WIDTH)
            .attr("height", PLOT_HEIGHT)
            .attr("style", "width: 100%; height: 100%")
            .style("background-color", "white")
            .style("-webkit-tap-highlight-color", "transparent")
            ;

        // Use an inline <style> in the SVG itself, instead of styling through CSS.
        // We need to do it this way as we otherwise cannot export the SVG (and JPG/PNG)
        // with styling applied: the SVG elements would only contain references to 
        // the CSS styling, but adding the actual styling declarations to the SVG is impossible,
        // as Vue doesn't support accessing <style> blocks (e.g. Template Ref doesn't work on <style>).
        // Using SVG_STYLE below is a fairly okay workaround.

        const SVG_STYLE = `
            /* Axis, ticks and grid */

            .axis path, .axis line {
              fill: none;
              stroke: #000;
              shape-rendering: crispEdges;
            }

            .tick text {
              font: 16px sans-serif;
              -webkit-user-select: none; /* Safari */
              -moz-user-select: none; /* Firefox */
              -ms-user-select: none; /* IE10+/Edge */
              user-select: none; /* Standard */
            }

            .x-axis .tick text {
                font: 13px sans-serif;
            }

            g.x-axis g.tick line {
                stroke: #888;
                stroke-width: 0.5;
            }

            g.y-axis g.tick line {
                stroke: #aaa;
                stroke-width: 0.5;
            }

            /* Title */

            text.title, text.subtitle {
                font-family: sans-serif;
                font-size: 14px;
                font-weight: bold;
                -webkit-user-select: none; /* Safari */
                -moz-user-select: none; /* Firefox */
                -ms-user-select: none; /* IE10+/Edge */
                user-select: none; /* Standard */
            }

            /* X and Y labels */
            text.x_label, text.y_label {
                font-family: sans-serif;
                font-size: 16px;
                //font-weight: bold;
                -webkit-user-select: none; /* Safari */
                -moz-user-select: none; /* Firefox */
                -ms-user-select: none; /* IE10+/Edge */
                user-select: none; /* Standard */
            }

            /* Legend */

            .legend text {
              font-family: sans-serif;
              -webkit-user-select: none; /* Safari */
              -moz-user-select: none; /* Firefox */
              -ms-user-select: none; /* IE10+/Edge */
              user-select: none; /* Standard */
            }

            .legend-caption {
              color: black;
              font-weight: bold;
            }

            .legend-color-text {
              color: black;
            }

            .legend-shape-text {
              color: black;
            }

            /* Statistics box plot */

            .stats {
                stroke-width: 2;
                shape-rendering: crispEdges;
                pointer-events: none;
            }
        `;

        // @ts-ignore
        main_svg.append('style')
            .text(SVG_STYLE);

        //
        // Axes
        //

        x_axis = d3.axisBottom(x_scale);
        y_axis = d3.axisLeft(y_scale);

        g_xaxis = main_svg.append("g")
            // @ts-ignore
            .attr("class", "axis")
            .attr("class", "x-axis")
            .call(x_axis)
            //.call(g => g.select(".domain").remove())            // Remove the horizontal line
            ;

        g_yaxis = main_svg.append("g")
            // @ts-ignore
            .attr("class", "axis")
            .attr("class", "y-axis")
            .call(y_axis)
            //.call(g => g.select(".domain").remove())            // Remove the vertical line
            ;

        //
        // Tooltip for markers
        //

        tooltip_div = plot_container.append("div")
            .attr("class", "tooltip")
            .style("opacity", 0)
            .style("stroke", "none")
            .style("position", "fixed")
            .style("display", "block")
            ;

        tooltip_div.append("text")
            .attr("class", "tooltip-text")
            ;

        //
        // Clip path to clip away markers/lines outside of the plot when using zooming.
        // Slightly larger than graph area to not clip away markers spanning axes/sides
        //

        let clip_path = main_svg.append("clipPath")
            // @ts-ignore
            .attr("id", "clip")
            ;

        clippath_rect = clip_path.append("rect");

        //
        // Main visual elements (clipped)
        //
        
        lines_group = main_svg.append("g")
            // @ts-ignore
            .attr("id", "lines")
            .attr("clip-path", "url(#clip)")
            ;

        markers_group = main_svg.append("g")
            // @ts-ignore
            .attr("id", "markers")
            .attr("clip-path", "url(#clip)")
            ;

        // Optional min-q1-median-q3-max indicator (beeswarm plot only)
        stats_group = main_svg.append("g")
            // @ts-ignore
            .attr("id", "stats")
            .attr("clip-path", "url(#clip)")
            ;

        //
        // Legend
        //
        
        legend_group = main_svg.append("g")
            // @ts-ignore
            .attr("id", "legend")
            .attr("class", "legend")
            ;

        // Title

        const title_group = main_svg.append("g")
            // @ts-ignore
            .attr("id", "title-group");

        title_text = title_group.append("text")
            .attr("id", "title")
            .attr("class", "title")
            .attr("text-anchor", "middle")
            ;

        subtitle_text = title_group.append("text")
            .attr("id", "subtitle")
            .attr("class", "subtitle")
            .attr("text-anchor", "middle")
            ;

        // X and Y labels

        x_label_text = main_svg.append("text")
            // @ts-ignore
            .attr("id", "x-label")
            .attr("class", "x_label")
            .attr("text-anchor", "middle")
            ;

        y_label_text = main_svg.append("text")
            // @ts-ignore
            .attr("id", "y-label")
            .attr("class", "y_label")
            .attr("text-anchor", "middle")
           ;

        setup_x_brush();
        setup_y_brush();
    }

    const x_brush_plot_height = 60;
    const x_brush_margin_top = 10;
    const x_brush_bar_height = 25;
    const x_brush_handle_width = 10;

    const y_brush_plot_width = 80;
    const y_brush_margin_left = 30;
    const y_brush_bar_width = 25;
    const y_brush_handle_height = 10;

    // https://observablehq.com/@d3/click-to-recenter-brush?collection=@d3/d3-brush
    // https://observablehq.com/@sarah37/snapping-range-slider-with-d3-brush
    function setup_x_brush()
    {
        console.log('setup_x_brush()')
        // XXX assumes x value is time, should hide brush if x is different value

        const svg = d3.select("#x-zoom-svg")
              //.attr("style", "width: 100%; height: 100%")
              //.attr("style", "background-color: red")
              .style("-webkit-tap-highlight-color", "transparent")
              ;

        // Background outlining full brush area, drawn *after* the brush selection,
        // to make sure stroke outline is visible
        g_brush_x_background_rect = svg.append("rect")
            // @ts-ignore
            .attr("id", "brush_x_background")
            .attr("stroke", "#eee")
            .attr("fill", "#eee")
            .attr("shape-rendering", "crispEdges")
            ;

        brush_x = d3.brushX()
            .extent([[PLOT_MARGIN_LEFT, x_brush_margin_top], [PLOT_WIDTH - PLOT_MARGIN_RIGHT, x_brush_margin_top+x_brush_bar_height]])
            .on("brush", function(event) {

                if (x_variable.value != "timestamp")
                {
                    // Beeswarm mode, no brushing possible
                    return;
                }

                console.log('X brush brush()', 'type', event.type, 'selection', event.selection, 'sourceEvent', event.sourceEvent, 'mode', event.mode);
                const selection = event.selection;

                console.log('X brush scale: domain', brush_x_scale.domain(), 'range', brush_x_scale.range());
                const [t0, t1] = selection.map(brush_x_scale.invert);
                console.log('X selection', selection, t0, t1);
                
                if (event.sourceEvent)
                    update_plot_time_range(t0, t1);

                // Update and move labels
                brush_x_left_label.attr('x', selection[0]-5)
                    .text(brush_time_format(t0));
                brush_x_right_label.attr('x', selection[1]-5)
                    .text(brush_time_format(t1));

                // Move brush handles
                handle.attr("display", null).attr("transform", function(d, i) { return `translate(${selection[i]},0)`; });

                // Update view
                // @ts-ignore
                console.log('main_svg.node()', main_svg.node());
                // main_svg.node() is typed as SVGSVGElement, as and such has no value attribute
                // @ts-ignore
                main_svg.node().value = selection.map(d => brush_x_scale.invert(d));
                // @ts-ignore
                main_svg.node().dispatchEvent(new CustomEvent("input"));
            });

        g_brush_x = svg.append("g")
            // @ts-ignore
            .attr("class", "brush")
            .call(brush_x)
            ;

        // labels
        brush_x_left_label = g_brush_x.append('text')
            .attr('id', 'left_label')
            .attr("fill", "black")
            .attr("text-anchor", "middle")
            .attr('x', 0)
            .attr('y', x_brush_margin_top+x_brush_bar_height + 13)
            ;

        brush_x_right_label = g_brush_x.append('text')
            .attr('id', 'right_label')
            .attr("fill", "black")
            .attr("text-anchor", "middle")
            .attr('x', 0)
            .attr('y', x_brush_margin_top+x_brush_bar_height + 25)            
            ;

        // Add brush handles    
        let brushResizePath = function(d) {
            var f = +(d.type == "e") ? 1 : -1;
            // move to: M x y
            // line to: L x y
            // horizontal line: H y, h dy
            // close path: Z
            return `
                M${0},${x_brush_margin_top+0.5}
                L${-f*(x_brush_handle_width+0.5)},${x_brush_margin_top+4}
                L${-f*(x_brush_handle_width+0.5)},${x_brush_margin_top+x_brush_bar_height-4}
                L${0},${x_brush_margin_top+x_brush_bar_height-0.5}
                Z
                M${-f*3},${x_brush_margin_top+8}
                v${x_brush_bar_height-16}
                M${-f*5},${x_brush_margin_top+8}
                v${x_brush_bar_height-16}
                M${-f*7},${x_brush_margin_top+8}
                v${x_brush_bar_height-16}
                `;
        }

        let handle = g_brush_x.selectAll(".handle--custom")
            .data([{type: "w"}, {type: "e"}])
            .join("path")
                .attr("class", "handle--custom")
                .attr("stroke", "black")
                .attr("fill", "lightgrey")
                .attr("cursor", "ew-resize")
                .attr("shape-rendering", "crispEdges")
                .attr("d", brushResizePath);        
        
        g_brush_x.selectAll(".overlay")
            .each(function(d) {
                // @ts-ignore
                d.type = "selection"; 
            })
            .on("mousedown touchstart", function (event) {
                // Clicking outside current selection will select the full range                
                g_brush_x.call(brush_x.move, [PLOT_MARGIN_LEFT, PLOT_WIDTH-PLOT_MARGIN_RIGHT]);
                // @ts-ignore
                //d3.select(this.parentNode).call(brush.move, [PLOT_MARGIN_LEFT, PLOT_WIDTH-PLOT_MARGIN_RIGHT]);
                reset_x_zoom();
                replot_data();
            })        
            ;

        // Select the entire range initially        
        g_brush_x.call(brush_x.move, [PLOT_MARGIN_LEFT, PLOT_WIDTH-PLOT_MARGIN_RIGHT]);
    }

    function setup_y_brush()
    {
        const svg = d3.select("#y-zoom-svg")
              //.attr("style", "width: 100%; height: 100%")
              //.attr("style", "background-color: red")
              .style("-webkit-tap-highlight-color", "transparent")
              ;

        // Background outlining full brush area
        g_brush_y_background_rect = svg.append("rect")
            // @ts-ignore
            .attr("id", "brush_y_background")
            .attr("stroke", "#eee")
            .attr("fill", "#eee")
            .attr("shape-rendering", "crispEdges")        
            ;

        brush_y = d3.brushY()
            .extent([[y_brush_margin_left, PLOT_MARGIN_TOP], [y_brush_margin_left+y_brush_bar_width, PLOT_HEIGHT-PLOT_MARGIN_BOTTOM]])
            .on("brush", function(event) {
                console.log('Y brush brush');

                const selection = event.selection;

                console.log('Y brush scale: domain', brush_y_scale.domain(), 'range', brush_y_scale.range());
                console.log(brush_y_scale.domain(), brush_y_scale.range());

                const [y1, y0] = selection.map(brush_y_scale.invert);            
                console.log('Y selection', selection, y0, y1);

                if (event.sourceEvent)
                    update_y_value_range(y0, y1);

                // Update and move labels
                brush_y_high_label.attr('y', selection[0]-16)
                    .text(brush_y_format.format(y1));
                brush_y_low_label.attr('y', selection[1]+16)
                    .text(brush_y_format.format(y0));

                // Move brush handles
                handle.attr("display", null).attr("transform", function(d, i) { return `translate(0,${selection[i]})`; });            

                // Update view
                // @ts-ignore
                main_svg.node().value = selection.map(d => brush_y_scale.invert(d));
                // @ts-ignore
                main_svg.node().dispatchEvent(new CustomEvent("input"));
            });

        g_brush_y = svg.append("g")
            // @ts-ignore
            .attr("class", "brush")
            .call(brush_y)
            ;

        // labels
        brush_y_high_label = g_brush_y.append('text')
            .attr('id', 'high_label')
            .attr("fill", "black")
            .attr("text-anchor", "middle")
            .attr("dominant-baseline", "hanging")
            .attr('x', y_brush_plot_width/2)
            .attr('y', PLOT_HEIGHT-PLOT_MARGIN_TOP-2*y_brush_handle_height)            
            ;

        brush_y_low_label = g_brush_y.append('text')
            .attr('id', 'low_label')
            .attr("fill", "black")
            .attr("text-anchor", "middle")
            .attr('x', y_brush_plot_width/2)
            .attr('y', PLOT_MARGIN_BOTTOM-2*y_brush_handle_height)
            ;

        // Add brush handles    
        let brushResizePath = function(d) {
            var f = +(d.type == "n") ? 1 : -1;
            // move to: M x y
            // horizontal line: H y, h dy
            // close path: Z
            return `
                M${y_brush_margin_left+0.5},${0}
                L${y_brush_margin_left+4},${f*(y_brush_handle_height+0.5)}
                L${y_brush_margin_left+y_brush_bar_width-4},${f*(y_brush_handle_height+0.5)}
                L${y_brush_margin_left+y_brush_bar_width-0.5},${0}
                Z
                M${y_brush_margin_left+8},${f*3}
                h${y_brush_bar_width-16}
                M${y_brush_margin_left+8},${f*5}
                h${y_brush_bar_width-16}
                M${y_brush_margin_left+8},${f*7}
                h${y_brush_bar_width-16}
                `;
        }

        let handle = g_brush_y.selectAll(".handle--custom")
            .data([{type: "n"}, {type: "s"}])
            .join("path")
                .attr("class", "handle--custom")
                .attr("stroke", "black")
                .attr("fill", "lightgrey")
                .attr("cursor", "ns-resize")
                .attr("shape-rendering", "crispEdges")
                .attr("d", brushResizePath);        
        
        g_brush_y.selectAll(".overlay")
            .each(function(d) { 
                // @ts-ignore
                d.type = "selection"; 
            })
            .on("mousedown touchstart", function (event) {
                // Clicking outside current selection will select the full range
                // @ts-ignore
                d3.select(this.parentNode).call(brush_y.move, [PLOT_MARGIN_TOP, PLOT_HEIGHT-PLOT_MARGIN_BOTTOM]);
                reset_y_zoom();
                replot_data();
            })
            ;

        // Select the entire range initially        
        g_brush_y.call(brush_y.move, [PLOT_MARGIN_TOP, PLOT_HEIGHT-PLOT_MARGIN_BOTTOM]);
    }

    function resize_plot(width, height)
    {
        if (height > 800)
          height = 800;
        
        PLOT_WIDTH = width;
        PLOT_HEIGHT = height;

        plot_container
            .attr("width", PLOT_WIDTH)
            .attr("height", PLOT_HEIGHT);

        // Based on https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas#scaling_for_high_resolution_displays
        const dpr = window.devicePixelRatio;
        const rect = plot_canvas.getBoundingClientRect();
        console.log(`resize_plot(${width},${height}) window.devicePixelRatio=${dpr} canvas.getBoundingClientRect() L${rect.left},T${rect.top} ${rect.width}x${rect.height}`);

        plot_canvas.width = PLOT_WIDTH * dpr;
        plot_canvas.height = PLOT_HEIGHT * dpr;
        plot_canvas.style.width = `${PLOT_WIDTH}px`
        plot_canvas.style.height = `${PLOT_HEIGHT}px`

        GRAPH_WIDTH = PLOT_WIDTH - PLOT_MARGIN_LEFT - PLOT_MARGIN_RIGHT;
        GRAPH_HEIGHT = PLOT_HEIGHT - PLOT_MARGIN_BOTTOM - PLOT_MARGIN_TOP;

        // XXX pass actual colormap and lines
        canvas_draw_plot(new Map(), []);

        d3.select("#x-zoom")
            .attr("width", PLOT_WIDTH)
            .attr("height", 70);

        d3.select("#x-zoom")
            .attr("width", 80)
            .attr("height", PLOT_HEIGHT);

        console.log('main_svg', main_svg);
        main_svg
            // @ts-ignore
            .attr("width", PLOT_WIDTH)
            .attr("height", PLOT_HEIGHT)
            .attr("viewBox", `0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`);

        g_xaxis
            .attr("transform", `translate(0,${PLOT_HEIGHT - PLOT_MARGIN_BOTTOM})`);

        g_yaxis
            .attr("transform", `translate(${PLOT_MARGIN_LEFT},0)`);

        clippath_rect
            .attr("x", PLOT_MARGIN_LEFT-6)
            .attr("y", PLOT_MARGIN_TOP-6)
            .attr("width", GRAPH_WIDTH+2*6)
            .attr("height", GRAPH_HEIGHT+2*6);

        legend_group
            .attr("transform", `translate(${PLOT_WIDTH-PLOT_MARGIN_RIGHT+16},${PLOT_MARGIN_TOP+16})`);

        title_text
            .attr("x", PLOT_MARGIN_LEFT+GRAPH_WIDTH/2)
            .attr("y", 20);

        subtitle_text
            .attr("x", PLOT_MARGIN_LEFT+GRAPH_WIDTH/2)
            .attr("y", 40);

        x_label_text
            .attr("x", PLOT_MARGIN_LEFT+GRAPH_WIDTH/2)
            .attr("y", PLOT_MARGIN_TOP+GRAPH_HEIGHT+75);

        let yl_x = 12;
        let yl_y = GRAPH_HEIGHT/2;

        y_label_text
            .attr("x", yl_x)
            .attr("y", yl_y)
            .attr("transform", `translate(${yl_x},${yl_y}) rotate(-90) translate(${-yl_x},${-yl_y})`);

        x_range_time = [PLOT_MARGIN_LEFT, PLOT_WIDTH - PLOT_MARGIN_RIGHT];    // [left, right]
        y_range = [PLOT_HEIGHT - PLOT_MARGIN_BOTTOM, PLOT_MARGIN_TOP];        // [bottom, top]

        if (x_variable.value == "timestamp")
        {
            x_scale.range(x_range_time);
            x_axis.tickSize(-GRAPH_HEIGHT);
            brush_x_scale.range(x_range_time);            
        }
        else
        {
            // Beeswarm plot
            const sep = GRAPH_WIDTH / overall_x_categories.length;
            x_range_category = [];
            for (let i = 0; i < overall_x_categories.length; i++)
                x_range_category.push(PLOT_MARGIN_LEFT+(0.5+i)*sep);
            x_scale.range(x_range_category);
        }

        x_axis.scale(x_scale)            
        g_xaxis.call(x_axis);   

        y_scale.range(y_range);
        brush_y_scale.range(y_range);    
        y_axis.tickSize(-GRAPH_WIDTH);
        g_yaxis.call(y_axis);        

        // X brush

        d3.select("#x-zoom-svg")
            .attr("width", PLOT_WIDTH)
            .attr("height", x_brush_plot_height)
            .attr("viewBox", [0, 0, PLOT_WIDTH, x_brush_plot_height]);

        g_brush_x_background_rect
            .attr("width", GRAPH_WIDTH)
            .attr("height", x_brush_bar_height)
            .attr("x", PLOT_MARGIN_LEFT)
            .attr("y", x_brush_margin_top);

        brush_x
            .extent([[PLOT_MARGIN_LEFT, x_brush_margin_top], [PLOT_WIDTH - PLOT_MARGIN_RIGHT, x_brush_margin_top + x_brush_bar_height]]);

        g_brush_x
            .call(brush_x);

        brush_x_left_label
            .attr('x', 0)
            .attr('y', x_brush_margin_top+x_brush_bar_height + 13);

        brush_x_right_label
            .attr('x', 0)   // XXX fix
            .attr('y', x_brush_margin_top+x_brush_bar_height + 25);

        // Y brush

        d3.select("#y-zoom-svg")
            .attr("width", y_brush_plot_width)
            .attr("height", PLOT_HEIGHT)
            .attr("viewBox", [0, 0, y_brush_plot_width, PLOT_HEIGHT]);

        g_brush_y_background_rect
            .attr("width", y_brush_bar_width)
            .attr("height", GRAPH_HEIGHT)
            .attr("x", y_brush_margin_left)
            .attr("y", PLOT_MARGIN_TOP);

        brush_y
            .extent([[y_brush_margin_left, PLOT_MARGIN_TOP], [y_brush_margin_left + y_brush_bar_width, PLOT_HEIGHT - PLOT_MARGIN_BOTTOM]]);

        g_brush_y
            .call(brush_y);

        brush_y_high_label
            .attr('x', y_brush_plot_width/2)
            .attr('y', PLOT_HEIGHT-PLOT_MARGIN_TOP-2*y_brush_handle_height);

        brush_y_low_label
            .attr('x', y_brush_plot_width/2)
            .attr('y', PLOT_MARGIN_BOTTOM-2*y_brush_handle_height);

        replot_data();
    }

    function reset_x_zoom()
    {
        console.log(new Date(), 'reset_x_zoom()');

        if (x_variable.value == "timestamp")
        {                    
            full_x_domain = [...overall_time_extent];
            x_domain = [...overall_time_extent];

            x_type = d3.scaleTime;
            x_scale = x_type(x_domain, x_range_time);//.nice();
            update_x_ticks(full_x_domain[0], full_x_domain[1]);

            console.log('x (time): domain ', x_domain, 'range ', x_range_time);
        }
        else
        {
            // Ordinal X scale (beeswarm plot)
            full_x_domain = [...overall_x_categories];
            x_domain = [...overall_x_categories];

            const sep = GRAPH_WIDTH / overall_x_categories.length;
            x_range_category = [];
            for (let i = 0; i < overall_x_categories.length; i++)
                x_range_category.push(PLOT_MARGIN_LEFT+(0.5+i)*sep);

            x_type = d3.scaleOrdinal;
            x_scale = x_type(x_domain, x_range_category);
            
            console.log('x (category): domain ', x_domain, 'range ', x_range_category);
        }

        x_axis.scale(x_scale);
        g_xaxis.call(x_axis);

        g_brush_x.call(brush_x.move, [PLOT_MARGIN_LEFT, PLOT_WIDTH-PLOT_MARGIN_RIGHT]);
    }

    function reset_y_zoom()
    {
        console.log(new Date(), 'reset_y_zoom()');

        full_y_domain = [...overall_value_extent];
        y_domain = [...overall_value_extent];

        y_type = y_logscale.value ? d3.scaleLog : d3.scaleLinear;

        if (y_logscale.value)
            full_y_domain[0] = y_domain[0] = Math.max(y_domain[0], 1e-6);
        else if (y_zero.value)
            full_y_domain[0] = y_domain[0] = Math.min(y_domain[0], 0.0);

        // nice() isn't always "nicer" when using d3.scaleLog (e.g. lots of unused domain space), 
        // but it can also be much worse when not using nice(), so we have it enabled by default
        y_scale = y_type(y_domain, y_range);
        brush_y_scale = y_type(full_y_domain, y_range);

        if (y_nice.value)
        {
            y_scale = y_scale.nice();
            brush_y_scale = brush_y_scale.nice();
        }

        console.log('y: domain ', y_domain, 'range ', y_range, 'zero?', y_zero.value, 'nice?', y_nice.value);

        y_axis.scale(y_scale);
        g_yaxis.call(y_axis);

        g_brush_y.call(brush_y.move, [PLOT_MARGIN_TOP, PLOT_HEIGHT-PLOT_MARGIN_BOTTOM]);
    }    

    // Datetime range in UTC
    function update_x_ticks(t0, t1)
    {
        // XXX Sigh, from https://d3js.org/d3-scale/time
        // The specified count is only a hint; the scale may return *more or fewer values* depending on the domain.
        // console.log(x_scale.ticks(10));

        // From https://d3js.org/d3-time
        // The d3-time module does not implement its own calendaring system; it merely implements a convenient API 
        // for calendar math on top of ECMAScript Date. Thus, it ignores leap seconds and can only work with the 
        // local time zone and Coordinated Universal Time (UTC).

        let tdiff_days = d3.timeDay.count(t0, t1);
        //console.log('tdiff_days', tdiff_days);

        // XXX should depend on plot width as well?
        if (tdiff_days <= 2)
        {
            if (tdiff_days == 0 && t0 == t1)
            {
                x_axis.tickValues([t0]);
            }
            else
            {
                // Variable number of ticks, with hour
                let ticks = d3.timeTicks(t0, t1, 10);
                if (ticks.length > 10)
                {
                    // Subsample
                    let tmp = [];
                    for (let i = 0; i < ticks.length; i += 2)
                        tmp.push(ticks[i]);
                    ticks = tmp;
                }
               x_axis.tickValues(ticks);
            }
            x_axis.tickFormat(d => d3.timeFormat('%d/%m/%y %H:%M')(d as Date));
        }
        else if (tdiff_days < 10)
        {
            // Show a tick at each day
            x_axis.tickValues(null)
                .ticks(d3.timeDay)
                .tickFormat(d => d3.timeFormat('%d/%m/%y')(d as Date));
        }
        else
        {
            /*
            // Show scale end points, date + time.
            // Show a fixed number of days (at 0:00) in between
            // XXX dang, time zones make this actually hard. 
            // If we place ticks at 0:00 for each UTC date they actually end up at 1:00 or 2:00 in local time.
            // While we want the ticks to represent *the start of the day in local time*.
            // But if we use ticks at 0:00 local time, then we run into DST handling. As e.g.
            // the segment 2:00-3:00 on 27/10/2024 "happens twice" (due to wintertijd activating).
            // We could show a true localtime value, i.e. what's on the wall clock, even when DST gets (de)activated.
            // But that requires knowing the moment that DST had an impact.
            // But then again, even with DST the 0:00 moment in local time only happens once
            // The formatted time is in local time
            const endpoint_format = d3.timeFormat('%d/%m/%y %H:%M');
            const midpoint_format = d3.timeFormat('%d/%m/%y');
            const NUM_MIDPOINT = 8;
            let values = [t0];
            values.push(t1);
            x_axis
                .tickValues(values)
                .tickFormat((d, i) => {
                    if (i == 0 || i == (NUM_MIDPOINT+2)-1)
                        return endpoint_format(d);
                    else
                        return midpoint_format(d);
                })
                ;
            */

            // Okay, let's be pragmatic. The real issue we're trying to solve is
            // that d3.timeTicks(..., n) does not guarantee to return exactly n ticks.
            // So let's just enforce that if it does return more ticks that we reduce
            // the number used.
            let ticks = d3.timeTicks(t0, t1, 10);
            if (ticks.length > 10)
            {
                // Subsample
                let tmp = [];
                for (let i = 0; i < ticks.length; i += 2)
                    tmp.push(ticks[i]);
                ticks = tmp;
            }
            x_axis.tickValues(ticks)
                .tickFormat(d => d3.timeFormat('%d/%m/%y')(d as Date));
        }
    }

    function update_plot_time_range(t0, t1)
    {
        console.log(`update_plot_time_range(${t0}, ${t1})`);

        x_domain = [t0, t1];

        x_scale.domain(x_domain);
        // Is this really needed, as the same scale is already set?
        x_axis.scale(x_scale);

        update_x_ticks(t0, t1);

        // Update X axis
        // @ts-ignore
        main_svg.selectAll(".x-axis").call(x_axis);

        replot_data();
    }

    function update_y_value_range(y0, y1)
    {
        console.log(`update_y_value_range(${y0}, ${y1})`);

        // Update scale
        y_domain = [y0, y1];
        y_scale.domain(y_domain);

        // Update Y axis
        // @ts-ignore
        main_svg.selectAll(".y-axis").call(y_axis);

        replot_data();
    }

    // XXX need to split into several parts, need more granularity in calling this function
    function update_plot(do_filter)
    {
        console.log(new Date(), `update_plot(${do_filter})`);

        processing_data.value = true;

        // Filter the test records based on system, environment and parameter values chosen by the user (if any)
        if (do_filter)
            filter_data();

        // Title

        let extra_title = [];

        if (study.value != '')
            extra_title.push(`study "${study.value}"`);

        if (start_date.value != '')
        {
            let sd = dayjs(start_date.value);
            if (end_date.value == '')
                extra_title.push(`${sd.format('DD/MM/YYYY')} - end`);
            else
            {
                let ed = dayjs(end_date.value);
                extra_title.push(`${sd.format('DD/MM/YYYY')} - ${ed.format('DD/MM/YYYY')}`);
            }
        }
        else if (end_date.value != '')
        {
            let ed = dayjs(end_date.value);
            extra_title.push(`start - ${ed.format('DD/MM/YYYY')}`);
        }

        title = `${group.value} / ${test.value} `;
        if (extra_title.length > 0)
            title += `(${extra_title.join(", ")})`;

        subtitle = "";
        let first = true;
        if (system.value != '')
        {
            subtitle += `System=${toRaw(system.value)}`;
            first = false;
        }

        if (environment.value != '')
        {
            if (!first)
                subtitle += " • ";
            subtitle += `Environment=${toRaw(environment.value)}`;
            first = false;
        }

        if (software_stack.value != '')
        {
            if (!first)
                subtitle += " • ";
            subtitle += `Software stack=${toRaw(software_stack.value)}`;
            first = false;
        }

        // XXX check size instead of bool value
        if (selected_parameter_filters.value)
        { 
            console.log('TITLE', selected_parameter_filters.value);
            for (let [param_name, param_value] of selected_parameter_filters.value)
            {
                if (param_value != '') {
                    if (!first)
                        subtitle += " • ";
                    let value = toRaw(param_value);
                    if (value == MISSING)
                        value = "&lt;missing&gt;";
                    subtitle += `${toRaw(param_name)}=${value}`;
                    first = false;
                }
            }
        }

        // Update axes
        if (x_variable.value == "timestamp")
        {                    
            full_x_domain = [...overall_time_extent];
            x_domain = [...overall_time_extent];

            console.log('x (time): domain ', x_domain, 'range ', x_range_time);

            x_type = d3.scaleTime;
            x_scale = x_type(x_domain, x_range_time);//.nice();

            // Needs to be a separate instance for the brush, as we update the plot x_scale/y_scale in response to brushing,
            // while the brush should always use the full domain/range
            brush_x_scale = x_type(x_domain, x_range_time);//.nice();            

            // @ts-ignore
            brush_x_left_label.text(brush_time_format(x_domain[0]));
            // @ts-ignore
            brush_x_right_label.text(brush_time_format(x_domain[1]));

            g_brush_x.style('visibility', 'visible');
            g_brush_x_background_rect.style('visibility', 'visible');
        }
        else
        {
            // Beeswarm plot

            // Ordinal X scale
            full_x_domain = [...overall_x_categories];
            x_domain = [...overall_x_categories];

            const sep = GRAPH_WIDTH / overall_x_categories.length;
            x_range_category = [];
            for (let i = 0; i < overall_x_categories.length; i++)
                x_range_category.push(PLOT_MARGIN_LEFT+(0.5+i)*sep);

            console.log('x (category): domain ', x_domain, 'range ', x_range_category);

            x_type = d3.scaleOrdinal;
            x_scale = x_type(x_domain, x_range_category);

            g_brush_x.style('visibility', 'hidden');
            g_brush_x_background_rect.style('visibility', 'hidden');

            if (y_boxplot.value)
            {
                // Don't allow Y zooming in boxplot mode
                g_brush_y.style('visibility', 'hidden');
                g_brush_y_background_rect.style('visibility', 'hidden');
            }
            else
            {
                g_brush_y.style('visibility', 'visible');
                g_brush_y_background_rect.style('visibility', 'visible');
            }
        }

        full_y_domain = [...overall_value_extent];
        y_domain = [...overall_value_extent];

        if (y_logscale.value)
            full_y_domain[0] = y_domain[0] = Math.max(y_domain[0], 1e-6);
        else if (y_zero.value)
            full_y_domain[0] = y_domain[0] = Math.min(y_domain[0], 0.0);

        console.log('y: domain ', y_domain, 'range ', y_range, 'y_zero?', y_zero.value, 'nice?', y_nice.value);

        y_type = y_logscale.value ? d3.scaleLog : d3.scaleLinear;
        // nice() isn't always "nicer" when using d3.scaleLog (e.g. lots of unused domain space), 
        // but it can also be much worse when not using nice(), so we have it enabled by default
        y_scale = y_type(y_domain, y_range);
        brush_y_scale = y_type(full_y_domain, y_range);

        if (y_nice.value)
        {
            y_scale = y_scale.nice();
            brush_y_scale.nice();
        }

        brush_y_low_label.text(brush_y_format.format(brush_y_scale.domain()[0]));
        brush_y_high_label.text(brush_y_format.format(brush_y_scale.domain()[1]));

        // Axes

        if (x_variable.value == "timestamp")
        {
            // Time
            x_axis = d3.axisBottom(x_scale)
                .tickSize(-GRAPH_HEIGHT)        // Vertical grid lines
                //.tickSizeOuter(0)             // Enabling this causes black border opposite axes to not get rendered
                .tickFormat(d => d3.timeFormat('%d/%m/%y')(d as Date))   // XXX work around typing issue
                .tickPadding(16)                // Space above the ticks, to place them further from the plot edge
                ;

            update_x_ticks(full_x_domain[0], full_x_domain[1]);
        }
        else
        {
            // Categorical (beeswarm)
            x_axis = d3.axisBottom(x_scale)
                .tickSizeOuter(0)
                //.tickFormat(v => v != MISSING ? (v as string) : "<missing>")
                ;      
        }

        y_axis = d3.axisLeft(y_scale)
            .tickSize(-GRAPH_WIDTH)     // Horizontal grid lines
            //.tickSizeOuter(0)
            .ticks(10, ",~r")
            ;

        // Heuristic for deciding when to switch to staggered X labels
        // We use length 5 for "missing", to have some width for that group
        const max_category_length = Math.max(...(overall_x_categories.map(el => el != MISSING ? el.length : 5)));
        if (x_variable.value != "timestamp" && max_category_length > 10 && overall_x_categories.length > 4)
        {
            g_xaxis.call(x_axis)
                .selectAll("text")
                    // Staggered Y position, blegh
                    .attr("transform", function (d, i) { return `translate(0,${i%3*20})`; })
                    //.style("text-anchor", "start")
                    // Slightly rotated. Not great, not terrible.
                    /*.style("text-anchor", "end")
                        //.attr("dx", "-.8em")
                        .attr("dy", ".15em")
                        .attr("transform", "rotate(-20)")*/
                    ;
        }
        else
            g_xaxis.call(x_axis);

        //g_xaxis.style("visibility", "hidden");
        g_yaxis.call(y_axis);

        // Color and shape mapping
        // We use a fixed color scheme for system and environment, for meaningful and consistent interpretation
        
        let color_map = {};
        let next_missing_color_index = 0;
        if (color_variable.value == "system")
        {
            color_categories.map(function(e) {
                let index = SYSTEM_TYPE_ORDER.indexOf(e);
                if (index == -1)
                {
                    console.warn(`Unknown node type "${e}" in determining color map!`);
                    color_map[e] = d3.schemePaired[next_missing_color_index++];
                }
                else
                    color_map[SYSTEM_TYPE_ORDER[index]] = SYSTEM_TYPE_COLORS[index];
            });
        }
        else if (color_variable.value == "environment")
        {
            color_categories.map(function(e) {
                let index = ENVIRONMENT_TYPE_ORDER.indexOf(e);
                if (index == -1)
                {
                    console.warn(`Unknown environment type "${e}" in determining color map!`);
                    color_map[e] = d3.schemePaired[next_missing_color_index++];
                }
                else
                    color_map[ENVIRONMENT_TYPE_ORDER[index]] = ENVIRONMENT_TYPE_COLORS[index];
            });
        }
        else if (color_variable.value == "software_stack")
        {
            color_categories.map(function(e) {
                let index = SOFTWARE_STACK_ORDER.indexOf(e);
                if (index == -1)
                {
                    console.warn(`Unknown software stack "${e}" in determining color map!`);
                    color_map[e] = d3.schemePaired[next_missing_color_index++];
                }
                else
                    color_map[SOFTWARE_STACK_ORDER[index]] = SOFTWARE_STACK_COLORS[index];
            });
        }
        else
        {
            if (color_categories.length > 10)
            {
                console.warn(`More than 10 color categories, switching to rainbow color map`);
                const N = color_categories.length;
                color_categories.map(function(e,i) {
                    color_map[e] = toRaw(e) == MISSING ? MISSING_COLOR : d3.interpolateRainbow(i/N);
                });
            }
            else
            {
                color_categories.map(function(e,i) {
                    color_map[e] = toRaw(e) == MISSING ? MISSING_COLOR : d3.schemeCategory10[i];
                });
            }
        }

        // Symbols
        let symbol_generator_map = {};
        symbol_generator_map2 = {};
        shape_categories.map(function(e,i) {
            symbol_generator_map[e] = SYMBOL_ORDER[i % SYMBOL_ORDER.length];
            symbol_generator_map2[e] = SYMBOL_ORDER2[i % SYMBOL_ORDER2.length];
        });

        console.log('symbol_generator_map', symbol_generator_map);
        console.log('symbol_generator_map2', symbol_generator_map2);

        // Gather data in lines
        // XXX Update data?

        if (x_variable.value == "timestamp")
        {
            // Line plot
            // Each set of points for a specific (system, environment, software stack, parameters...) combination will become a line.

            // Group records by system, environment and software stack, plus any test parameters on the data points
            let keys = [r => r.system, r => r.environment];
            if (software_stack.value != "production")
                keys.push(r => r.software_stack);

            let params = Array.from(occurring_parameter_values.keys());
            params.forEach(function(pname) {
                keys.push(function(r) {
                    let tp = r.test_parameters.find(e => e.name == pname);
                    if (!tp)
                        return MISSING;
                    else
                        return tp.value;
                });
            });

            // XXX rename in line_segments
            let line_groups = [];

            //@ts-ignore
            d3.flatGroup(filtered_records, ...keys).forEach(function(group) {

                // group = [ key1, key2, ..., values ]
                let line_records = group[group.length-1];

                // Sort by timestamp
                line_records.sort(function(a, b) {
                    return a.timestamp - b.timestamp;
                })
                //console.log('line_records', line_records);

                // Split into segments, based on success yes/no
                let segments = [];
                let segment = [];
                let last_result = line_records[0].result == 'success';

                line_records.forEach(r => {
                    if ((r.result == 'success') != last_result)
                    {
                        // Start new segment
                        segments.push(segment);
                        last_result = r.result == 'success';
                        segment = [r];
                    }
                    else
                        segment.push(r);
                });

                if (segment.length > 0)
                    segments.push(segment);

                // For segments of non-successful tests set their Y value based on the previous/next
                // successful result (to have some continuity in the lines, as there is no actual value
                // associated with non-successful results). Also copy prev/next successful record,
                // to get dotted lines to/from the first/last non-successful marker.
                segments.forEach((segment, index) => {

                    if (segment[0].result == "success")
                        return true;

                    // Defaults for when there's only a single failed segment, no good value available
                    // XXX what makes sense? for higher-is-better 0 is okay, but for lower-is-better it should be the max of the scale...
                    // plus 0 causes issue in log-scale mode
                    let value = `${FAILED_Y_VALUE}`;
                    let unit = "unitless";

                    if (index > 0)
                    {
                        // Take last successful test value
                        const prev_segment = segments[index-1];
                        const prev_record = prev_segment[prev_segment.length-1];
                        value = prev_record.pv_value;
                        unit = prev_record.pv_unit;
                    }
                    // First segment has failures, take next successful test value
                    // index == 0 at this point
                    else if (segments.length > 1)
                    {
                        const next_segment = segments[index+1];
                        const next_record = next_segment[0];
                        value = next_record.pv_value;
                        unit = next_record.pv_unit;
                    }

                    // Update the values in the records used during plotting
                    segment.forEach(r => {
                        r.pv_value = value;
                        r.pv_unit = unit;
                    });

                    // Add begin/end "records" as needed to link up failure segments
                    // to success segments
                    if (index > 0)
                    {
                        const prev_segment = segments[index-1];
                        const prev_record = prev_segment[prev_segment.length-1];
                        let copy_prev = { ...toRaw(prev_record) };
                        copy_prev.result = segment[0].result;
                        segment.splice(0, 0, copy_prev);
                    }

                    if (index+1 < segments.length)
                    {
                        const next_segment = segments[index+1];
                        const next_record = next_segment[0];
                        let copy_next = { ...toRaw(next_record) };
                        copy_next.result = segment[0].result;
                        segment.push(copy_next);
                    }
                });

                segments.forEach(s => line_groups.push(s));

            });

            //console.log(line_groups.length, 'line segments', line_groups);

            canvas_draw_plot(color_map, line_groups);
        }
        else
        {
            // Beeswarm plot
            markers_group
                .selectAll(".plot-marker")
                .data(filtered_records)
                .join("path")            
                    .attr("class", "plot-marker")
                    // We use stroke to highlight the current marker in the tooltip handler, and so set it to none here.
                    // In this way we don't have to restore to what it would have been (and thus store the value somewhere).
                    .attr("stroke", "none")
                    .attr("fill", d => color_map[color_func(d)])
                    .attr("d", d => symbol_generator_map[shape_func(d)]())
                    .attr("transform", d => `translate(${x_scale(x_func(d))}, ${protected_y_scale(+d.pv_value)})`)
                    .on("mouseover", marker_mouseover)
                    .on("mousemove", marker_mousemove)
                    .on("mouseleave", marker_mouseleave)
                    .on("mousedown", marker_mousedown)
                ;

            // Hide lines
            // XXX this actually removes them
            // @ts-ignore
            main_svg.selectAll(".plot-line")
              .remove()
              ;

            // XXX make sure system time uses fixed sort order, and not alphabetical

            // Initialize marker target positions
            filtered_records.forEach(function(d) {
                // Initial X value, will be altered by layout below in many cases
                d.x = x_scale(x_func(d));
                // Y value based on pv_value, will stay fixed
                d.y = protected_y_scale(+d.pv_value);
            });

            // For each X category value we create a separate beeswarm plot (group)
            const num_groups = overall_x_categories.length;

            // Maximum width (in pixels) of each group, to make sure markers of different
            // groups don't overlap after layout
            const max_group_width = 0.95 * GRAPH_WIDTH / num_groups;

            // Marker radius in pixels
            const R = 5, R2 = R*R;

            // Gather statistics for each group
            let statistics = [];

            // Layout each group separately
            d3.flatGroup(filtered_records, r => x_func(r)).forEach(function(group, index) {

                let group_records = group[group.length-1];

                // Sort by increasing pv_value, for computing statistics. This is
                // crucial for d3.quantileSorted() to return correct results!
                group_records.sort(function(a,b) {
                    return (+a.pv_value) - (+b.pv_value);
                });
                console.log('group_records', group_records);

                const min_value = +group_records[0].pv_value;
                const max_value = +group_records[group_records.length-1].pv_value;              
                const median_value = d3.median(group_records, 
                    //@ts-ignore
                    r => +r.pv_value);
                const q1_value = d3.quantileSorted(group_records, 0.25, 
                    //@ts-ignore
                    r => +r.pv_value);
                const q3_value = d3.quantileSorted(group_records, 0.75, 
                    //@ts-ignore
                    r => +r.pv_value);
                console.log(`min ${min_value}, q1 ${q1_value}, median ${median_value}, q3 ${q3_value}, max ${max_value}`);

                const stats_center_x = group_records[0].x;
                const min_y = protected_y_scale(min_value);
                const max_y = protected_y_scale(max_value);
                const median_y = protected_y_scale(median_value);
                const q1_y = protected_y_scale(q1_value);
                const q3_y = protected_y_scale(q3_value);

                statistics.push([stats_center_x, min_y, q1_y, median_y, q3_y, max_y]);

                // Sort by decreasing Y value, as we build up the beeswarm from
                // bottom to top in the SVG.
                // XXX if we end up supporting varying marker sizes this needs
                // to change to y+radius, to sort by lowest point on the marker
                group_records.sort(function(a,b) {
                    return b.y - a.y;
                });

                //console.log('group records', group_records);

                // Add markers one by one, moving upwards in the plot, checking
                // for overlap with already placed markers. We don't need to check
                // against all placed markers, but only those that have overlap in Y. 
                // We keep track of a small set of "active" markers: the ones placed
                // last, and most likely to have an overlapping Y range. As we build up
                // going upwards we can decide when an active marker can no longer overlap
                // in Y with the points left to place, keeping the number of active markers
                // (and thus placement positions) manageable.

                // Bootstrap with a single marker (array stores index in group_records)
                let active_markers = [0];

                let placement_options = [];
                let make_inactive = new Set();

                let comps = 0;
                let max_active_markers = 0;

                // Insert all the other markers one-by-one, going upwards
                for (var i = 1; i < group_records.length; i++)
                {
                    let n = group_records[i];

                    // The most optimal place for this marker, based on its associated
                    // data.
                    const target_x = n.x;
                    const target_y = n.y;

                    //console.log(`checking ${i}, ${n.pv_value} (${target_x},${target_y})`);
                    //console.log(`active markers`, active_markers);

                    // Determine potential overlap with active markers
                    placement_options = [];
                    make_inactive.clear();
                    let overlap = false;

                    if (active_markers.length > max_active_markers)
                        max_active_markers = active_markers.length;

                    active_markers.forEach(function (a_idx)
                    {
                        const a = group_records[a_idx];
                        const a_y = a.y;
                        const dy = a_y - target_y;
                        //console.log(`target Y ${target_y}, active marker Y ${a_y}`);

                        if (dy > 2*R)
                        {
                            // No overlap possible, Y too far apart, marker no longer active
                            //console.log(`no Y overlap, making ${a_idx} inactive`);
                            make_inactive.add(a_idx);
                            return;
                        }

                        const a_x = a.x;
                        const dx = a_x - target_x;

                        if (dx*dx + dy*dy < 4*R2)
                        {
                            // Found an overlapping active marker
                            //console.log(`actual overlap with ${a_idx} (${a_x},${a_y})`);
                            comps++;
                            overlap = true;
                        }

                        // Generate two candidate positions based on this active marker's placement:
                        // just left-of and right-of the active marker, at the target Y value
                        // XXX shouldn't we check if the candidate positions overlap existing markers?
                        // Also, we re-generate the same cadindate positions for markers that stay active,
                        // not entirely optimal
                        const cdx = Math.sqrt(4*R2 + 16 - dy*dy);
                        const cx1 = a_x - cdx;
                        const cx2 = a_x + cdx;
                        //console.log(`candidates from ${a_idx}: cx1 ${cx1}, cx2 ${cx2}`);

                        placement_options.push(cx1);
                        placement_options.push(cx2);
                    });

                    //console.log(`overlap ${overlap}, placement_options ${placement_options}`);

                    // Remove inactive markers from the active list
                    make_inactive.forEach(function(idx: any) {
                        active_markers.splice(active_markers.indexOf(idx), 1);
                    });

                    if (overlap)
                    {
                        // Check all placement options against leftover active markers,
                        // take non-overlapping placement with lowest X difference from target X
                        //console.log(`checking ${placement_options.length} options for overlap against active markers`, active_markers);

                        let best_abs_dx = 1000*GRAPH_WIDTH;
                        let best_cx = 0.0;

                        placement_options.forEach(function(cx)
                        {
                            //console.log(`testing cx ${cx}, best_abs_dx = ${best_abs_dx}`, active_markers);
                            const abs_dx = Math.abs(cx - target_x);
                            if (abs_dx >= best_abs_dx)
                            {
                                // Don't bother, can't improve best found so far
                                return;
                            }

                            for (var j = 0; j < active_markers.length; j++)
                            {
                                const a_idx = active_markers[j];
                                const a = group_records[a_idx];
                                const dx = a.x - cx;
                                const dy = a.y - target_y;

                                if (dx*dx + dy*dy < 4*R2)
                                {        
                                    comps++;
                                    //console.log('overlaps!', dx, dy);
                                    // Have at least one active marker overlapping with this
                                    // placement option, so ignore this placement option further
                                    return;
                                }
                            }

                            //console.log(`new best ${best_cx} (${best_abs_dx})`);
                            best_abs_dx = abs_dx;
                            best_cx = cx;
                        });

                        if (best_abs_dx < 999*GRAPH_WIDTH)
                        {
                            // Update marker with best X placement found
                            //console.log(`best cx ${best_cx} (${best_abs_dx})`);

                            // Enforce maximum group width
                            if (best_cx < n.x)
                                n.x = Math.max(best_cx, n.x-0.45*max_group_width);
                            else
                                n.x = Math.min(best_cx, n.x+0.45*max_group_width);
                        }
                        else
                        {
                            // Don't update, keep marker at least in the plot
                            console.warn(`No valid placement option found!`);
                        }
                    }
                    // else: can leave marker at target location, no overlap

                    // Marker just placed is now active
                    active_markers.push(i);
                }

                console.log(`group ${index}, ${comps} comps, max active markers ${max_active_markers}`);
            });

            // Update final marker positions of all groups
            // @ts-ignore
            main_svg.selectAll(".plot-marker")
                .attr("transform", d => `translate(${d.x}, ${d.y})`)        
                ;

            // Update statistics overlay for all groups

            const box_width = 30;
            
            if (y_boxplot.value)
            {
                // @ts-ignore
                main_svg.selectAll(".plot-marker")
                    .remove()
                    ;

                // XXX there must be a better way to add the different elements of a
                // single box plot in one go...
                stats_group
                    .selectAll(".stats-box")
                    .data(statistics)
                    .join("rect")
                        .attr("class", "stats stats-box")
                        // [stats_center_x, min_y, q1_y, median_y, q3_y, max_y]
                        .attr("x", d => d[0]-0.5*box_width)
                        .attr("y", d => d[4])
                        .attr("width", box_width)
                        .attr("height", d => d[2] - d[4])
                        .style("fill", "none")
                        .style("stroke", "black")
                    ;

                stats_group
                    .selectAll(".stats-median")
                    .data(statistics)
                    .join("line")
                        .attr("class", "stats stats-median")
                        .attr("x1", d => d[0]-0.5*box_width)
                        .attr("x2", d => d[0]+0.5*box_width)
                        .attr("y1", d => d[3])
                        .attr("y2", d => d[3])
                        .style("fill", "none")
                        .style("stroke", "black")
                    ;

                stats_group
                    .selectAll(".stats-upper-vline")
                    .data(statistics)
                    .join("line")
                        .attr("class", "stats stats-upper-vline")
                        .attr("x1", d => d[0])
                        .attr("x2", d => d[0])
                        .attr("y1", d => d[4])
                        .attr("y2", d => d[5])
                        .style("fill", "none")
                        .style("stroke", "black")
                    ;

                stats_group
                    .selectAll(".stats-lower-vline")
                    .data(statistics)
                    .join("line")
                        .attr("class", "stats stats-lower-vline")
                        .attr("x1", d => d[0])
                        .attr("x2", d => d[0])
                        .attr("y1", d => d[1])
                        .attr("y2", d => d[2])
                        .style("fill", "none")
                        .style("stroke", "black")
                    ;

                stats_group
                    .selectAll(".stats-upper-hline")
                    .data(statistics)
                    .join("line")
                        .attr("class", "stats stats-upper-hline")
                        .attr("x1", d => d[0]-0.5*box_width)
                        .attr("x2", d => d[0]+0.5*box_width)
                        .attr("y1", d => d[5])
                        .attr("y2", d => d[5])
                        .style("fill", "none")
                        .style("stroke", "black")
                    ;

                stats_group
                    .selectAll(".stats-lower-hline")
                    .data(statistics)
                    .join("line")
                        .attr("class", "stats stats-lower-hline")
                        .attr("x1", d => d[0]-0.5*box_width)
                        .attr("x2", d => d[0]+0.5*box_width)
                        .attr("y1", d => d[1])
                        .attr("y2", d => d[1])
                        .style("fill", "none")
                        .style("stroke", "black")
                    ;
            }
        }

        if (x_variable.value == "timestamp" || !y_boxplot.value)
        {
            // Hide any stats box plot
            stats_group
                .selectAll("rect")
                .remove()
                ;

            stats_group
                .selectAll("line")
                .remove()
                ;
        }

        // Legend

        color_legend_entries = [];
        color_categories.forEach(function(value) {
            color_legend_entries.push([color_map[value], value]);
        });
        console.log('color_legend_entries', color_legend_entries);

        // Use an array of indices (0..n-1) as data in the d3 calls below, instead of the values directly
        let color_legend_indices = Array.from(Array(color_legend_entries.length).keys());
        let shape_indices = Array.from(Array(shape_categories.length).keys());

        console.log('color_categories', color_categories, 'color_indices', color_legend_indices);

        let legend_captions = [];
        let shape_y = 0;

        // Color and shape legend caption
        let color_legend_variable = color_variable.value;
        if (color_variable.value != '' && !y_boxplot.value)
        {
            if (color_variable.value == "system")
                color_legend_variable = "System";
            else if (color_variable.value == "environment")
                color_legend_variable = "Environment";
            else if (color_variable.value == "software_stack")
                color_legend_variable = "Software stack";

            legend_captions.push(color_legend_variable);
            shape_y = (color_legend_indices.length+2)*legend_item_height;
        }

        // XXX consistent shape order in legend and shape-node-type pairing?
        let shape_legend_variable = shape_variable.value;
        if (shape_variable.value != '' && !y_boxplot.value)
        {
            if (shape_variable.value == "system")
                shape_legend_variable = "System";
            else if (shape_variable.value == "environment")
                shape_legend_variable = "Environment";
            else if (shape_variable.value == "software_stack")
                shape_legend_variable = "Software stack";

            legend_captions.push(shape_legend_variable);
        }

        // Caption(s)
        legend_group
            .selectAll(".legend-caption")
            // XXX little convoluted to it this way, but okay
            .data(legend_captions)
            .join("text")
                .attr("class", "legend-caption")
                .attr("x", 0)
                .attr("y", (d,i) => i*shape_y)
                .text(d => d)
            ;

        if (color_variable.value != '' && !y_boxplot.value)
        {
            // Color block and text
            legend_group
              .selectAll(".legend-color-block")
              .data(color_legend_indices)
              .join("rect")
                  .attr("class", "legend-color-block")
                  .attr("x", 0)
                  .attr("y", i => legend_item_height*(i+1) - 0.5*legend_color_block_height)
                  .attr("width", legend_color_block_width)
                  .attr("height", legend_color_block_height)
                  .attr("fill", i => color_legend_entries[i][0])
              ;

            legend_group
              .selectAll(".legend-color-text")
              .data(color_legend_indices)
              .join("text")
                  .attr("class", "legend-color-text")
                  .attr("dominant-baseline", "middle")
                  .attr("x", legend_color_block_width+8)
                  .attr("y", i => legend_item_height*(i+1))
                  .text(i => color_legend_entries[i][1] != MISSING ? color_legend_entries[i][1] : "<missing>")
              ;
        }
        else
        {
            legend_group
              .selectAll(".legend-color-block")
              .remove()
              ;

            legend_group
              .selectAll(".legend-color-text")
              .remove()
              ;
        }

        // Shape blocks and text
        if (shape_variable.value != '' && !y_boxplot.value)
        {
            legend_group
              .selectAll(".legend-shape-block")
              .data(shape_indices)
              .join("path")
                  .attr("class", "legend-shape-block")
                  .attr("transform", i => `translate(10, ${shape_y + (i+1)*legend_item_height})`)
                  .attr("d", i => symbol_generator_map[shape_categories[i]]())
                  .attr("stroke", "#999")
                  .attr("stroke-width", 2)
                  .attr("fill", "none")
              ;

            legend_group
              .selectAll(".legend-shape-text")
              .data(shape_indices)
              .join("text")
                  .attr("class", "legend-shape-text")
                  .attr("dominant-baseline", "middle")
                  .attr("x", legend_color_block_width+8)
                  .attr("y", i => shape_y + legend_item_height*(i+1))
                  .text(i => shape_categories[i] != MISSING ? shape_categories[i] : "<missing>")
              ;
        }
        else
        {
            legend_group
              .selectAll(".legend-shape-block")
              .remove()
              ;

            legend_group
              .selectAll(".legend-shape-text")
              .remove()
              ;              
        }

        processing_data.value = false;
        console.log(new Date(), 'update_plot() done');
    }

    function replot_data()
    {
        // Data unchanged, simply replot
        console.log(new Date(), 'replot_data()');

        if (x_variable.value == "timestamp")
        {
            // @ts-ignore
            main_svg.selectAll(".plot-marker")
                .attr("transform", d => `translate(${x_scale(d.timestamp)}, ${protected_y_scale(+d.pv_value)})`)
                ;

            // @ts-ignore
            main_svg.selectAll(".plot-line")
                .attr("d", d3.line()
                  .x(d => //@ts-ignore
                      x_scale(d.timestamp))
                  .y(d => //@ts-ignore
                      protected_y_scale(+d.pv_value))
                )
                ;
        }
        else
        {
            // Beeswarm plot
            // @ts-ignore
            main_svg.selectAll(".plot-marker")
                .attr("transform", d => `translate(${d.x}, ${protected_y_scale(+d.pv_value)})`)
                ;
        }

        console.log(new Date(), 'replot_data() done');

        canvas_draw_plot(new Map(), []);
    }

    function x_variable_changed()
    {
        update_plot(true);
    }

    function y_variable_changed()
    {
        reset_x_zoom();
        reset_y_zoom();
        update_plot(true);
    }

    function color_variable_changed()
    {
        reset_x_zoom();
        reset_y_zoom();
        update_plot(true);
    }

    function shape_variable_changed()
    {
        reset_x_zoom();
        reset_y_zoom();
        update_plot(true);
    }

    function system_filter_changed()
    {
        reset_x_zoom();
        reset_y_zoom();
        update_plot(true);
    }

    function environment_filter_changed()
    {
        reset_x_zoom();
        reset_y_zoom();
        update_plot(true);
    }

    function software_stack_filter_changed()
    {
        reset_x_zoom();
        reset_y_zoom();
        update_plot(true);
    }

    function parameter_filter_changed(param_name, param_value)
    {        
        console.log(`parameter_filter_changed(${param_name}, ${param_value})`);
        selected_parameter_filters.value.set(param_name, param_value);

        console.log(`selected_parameter_filters (${selected_parameter_filters.value.size} entries):`);
        console.log(selected_parameter_filters.value);

        reset_x_zoom();
        reset_y_zoom();
        update_plot(true);
    }

    function toggle_y_logscale()
    {
        y_logscale.value = !y_logscale.value;
        y_zero.value = false;
        reset_x_zoom(); // Call to update_plot() will screw up X zoom if we don't call this, see #57
        reset_y_zoom();
        update_plot(false);
    }

    function toggle_y_zero()
    {
        y_zero.value = !y_zero.value;
        reset_x_zoom(); // Call to update_plot() will screw up X zoom if we don't call this, see #57
        reset_y_zoom();
        update_plot(false);
    }

    function toggle_y_nice()
    {
        y_nice.value = !y_nice.value;
        reset_x_zoom(); // Call to update_plot() will screw up X zoom if we don't call this, see #57
        reset_y_zoom();
        update_plot(false);
    }

    function toggle_y_boxplot()
    {
        y_boxplot.value = !y_boxplot.value;
        if (y_boxplot.value)
            reset_y_zoom();
        update_plot(false);
    }

    function serialize_svg() 
    {
        // After https://observablehq.com/@mbostock/saving-svg
        const xmlns = "http://www.w3.org/2000/xmlns/";
        const xlinkns = "http://www.w3.org/1999/xlink";
        const svgns = "http://www.w3.org/2000/svg";

        // Assume svg is d3 object
        // @ts-ignore
        let svg_node = main_svg.node().cloneNode(true);

        // Update some attributes
        const fragment = window.location.href + "#";
        const walker = document.createTreeWalker(svg_node, NodeFilter.SHOW_ELEMENT);
        while (walker.nextNode()) {
          for (const attr of (walker.currentNode as any).attributes) {
            if (attr.value.includes(fragment)) {
              attr.value = attr.value.replace(fragment, "#");
            }
          }
        }

        svg_node.setAttributeNS(xmlns, "xmlns", svgns);
        svg_node.setAttributeNS(xmlns, "xmlns:xlink", xlinkns);

        // Serialize
        const serializer = new window.XMLSerializer;
        const string = serializer.serializeToString(svg_node);
        console.log(`serialize() returning ${string.length} bytes`);
        return new Blob([string], {type: "image/svg+xml"});
    }

    function rasterize(imgtype) 
    {
        let resolve, reject;
        const promise = new Promise((y, n) => (resolve = y, reject = n));
        const image = new Image;
        image.onerror = reject;
        image.onload = () => {
            // @ts-ignore
            const rect = main_svg.node().getBoundingClientRect();
            let canvas = document.createElement('canvas');
            canvas.width = PLOT_WIDTH;
            canvas.height = PLOT_HEIGHT;
            const context = canvas.getContext('2d');//rect.width, rect.height);
            context.drawImage(image, 0, 0, rect.width, rect.height);
            context.canvas.toBlob(resolve, imgtype);
        };
        image.src = URL.createObjectURL(serialize_svg());
        return promise;
    }

    function export_name()
    {
        const f = d3.timeFormat("%Y%m%d-%H%M%S");
        return `${f(new Date())}-${group.value}-${test.value}-${y_variable.value}`;
    }

    function export_svg()
    {
        saveAs(serialize_svg(), export_name()+'.svg')
    }

    function export_png()
    {
        rasterize('image/png').then(b => saveAs(b as Blob, export_name()+'.png'))
    }

    function export_jpg()
    {
        rasterize('image/jpeg').then(b => saveAs(b as Blob, export_name()+'.jpg'))
    }

    // Tooltip mouse handlers

    function marker_mouseover(event) {
        tooltip_div.style("opacity", 1);
    }

    function marker_mouseleave(event) {
        tooltip_div
            //.transition()
                //.duration(150)
                .style('opacity', 0)
                .style('pointer-events', 'none')
                //.style('right', `3000px`)
                //.style('top', `3000px`)
                ;

        d3.select(event.currentTarget)
          .style("stroke", "none")
          ;        
    }

    const tooltip_format_time = d3.timeFormat("%a %d/%m/%Y &bull; %H:%M:%S.%L (local)");

    function string_value(s)
    {
        if (s == "")
            return "&lt;empty string&gt;";
        return s;
    }

    function parameter_value(p)
    {
        if (p.value == MISSING)
            return "&lt;missing&gt;";
        else if (p.value == "")
            return "&lt;empty string&gt;";
        else
            return p.value;
    }

    function marker_mousemove(event, d) {
        const [x, y] = d3.pointer(event, main_svg);
        
        let s = '<table class="tooltip-table">';
        s += `
            <tr><td><b>testcase id</b>          <td>${d.id}</tr>
            <tr><td><b>timestamp</b>            <td>${tooltip_format_time(d.timestamp)}</tr>            
            `;

        if (d.result != "success")
        {
            s += `<tr><td><b>result</b>               <td style="color: red">${d.result}`;
            if (d.fail_phase)
                s += ` (${d.fail_phase} phase)`;
            s += '</tr>';

            if (d.fail_reason)
            {
                let r = d.fail_reason;
                if (r.length > 128) r = r.substring(0, 128)+'...';
                s += `<tr><td><b>fail reason</b>          <td style="color: red">${r}</tr>`;
            }
        }
        else
            s += `<tr><td><b>${y_variable.value}</b>  <td><b>${brush_y_format.format(d.pv_value)} ${y_unit.value}</b></tr>`;

        s += `
            <tr style="background-color: lightgrey"><td><b>system</b>               <td>${string_value(d.system)}</tr>
            <tr style="background-color: lightgrey"><td><b>environment</b>          <td>${string_value(d.environment)}</tr>
            <tr style="background-color: lightgrey"><td><b>software stack</b>       <td>${
                string_value(d.software_stack)} ${d.is_production_software_stack ? "(production)" : ""}</tr>
            <tr style="background-color: lightgrey"><td><b>study</b>                <td>${string_value(d.study)}</tr>
            `;
                        
        // Show all parameter values set on the data point
        d.test_parameters.forEach(p => {
            s += `<tr style="background-color: lightgrey"><td><b>${p.name}</b>    <td>${parameter_value(p)}</tr>`;
        })

        if (d.nodes && d.nodes.length > 0)
            s += `<tr><td><b>nodes</b>          <td>${d.nodes.join(", ")}</tr>`;
        if (d.description)
            s += `<tr><td><b>description</b>    <td>${string_value(d.description)}</tr>`;
        if (d.maintainers && d.maintainers.length > 0)
            s += `<tr><td><b>maintainers</b>    <td>${d.maintainers.join(", ")}</tr>`;
        if (d.tags && d.tags.length > 0)
            s += `<tr><td><b>tags</b>           <td>${d.tags.join(", ")}</tr>`;
        if (d.test_suite_branch)
            s += `<tr><td><b>test_suite_branch</b>    <td>${d.test_suite_branch}</tr>`;
        if (d.test_suite_version)
            s += `<tr><td><b>test_suite_version</b>   <td>${d.test_suite_version}</tr>`;
        if (d.test_suite_commit)
            s += `<tr><td><b>test_suite_commit</b>    <td>${d.test_suite_commit}</tr>`;
        if (d.git_link)
            s += '<tr><td><b>git_link</b>             <td>(click data point to open gitlab in new tab)</tr>';
        
        s += '</table>';

        //console.log('tooltip html', s);
        d3.select('.tooltip-text').html(s);
        
        //console.log('tooltip', x, y);
        const tooltip_width = 500;
        const right = x - 20;
        const left = right - tooltip_width;    

        tooltip_div
          .style('left', `${left}px`)          
          .style('width', `${tooltip_width}px`)
          .style('top', `${y-70}px`)
          ;

        d3.select(event.currentTarget)
          .style("stroke", "black")
          .style("stroke-width", 3)
          .style("opacity", 1)
          ;
    }

    function marker_mousedown(event, d) {
        if (event.buttons == 1 && d.git_link)
            window.open(d.git_link, "_blank");
    }

    onMounted(() => {
        store.dispatch(`reframe/get_studies`).then(()=>{
            store.dispatch(`reframe/get_groups`, {'study': 'default'})
        });

        main_svg = d3.select('#main-svg');

        plot_container = d3.select('#plot-container');
        plot_canvas = d3.select('#plot-canvas').node();
        plot_context = plot_canvas.getContext('2d');

        setup_plot();
        canvas_draw_plot(new Map(), []);

        // Force an initial resizing
        resize_plot(PLOT_WIDTH, PLOT_HEIGHT);
    })

    window.addEventListener("resize", () => {
        if (plot_container.node())
        {
            let width = plot_container.node().offsetWidth;
            let height = plot_container.node().offsetHeight;
            console.log(`plot container resized to ${width},${height}`);
            if (width > 0 && height > 0)
                resize_plot(width, height);
        }
    });

    function canvas_draw_plot(color_map, line_groups)
    {
        const t0 = new Date().getTime();

        plot_context.resetTransform();
        //plot_context.translate(0.5, 0.5);
        plot_context.scale(window.devicePixelRatio, window.devicePixelRatio);

        //console.log('draw_plot()', plot_canvas.width, plot_canvas.height, PLOT_WIDTH, PLOT_HEIGHT);
        plot_context.clearRect(0, 0, plot_canvas.width, plot_canvas.height);

        if (test.value == '')
        {
            // Empty plot
            plot_context.font = "16px sans-serif";
            plot_context.textAlign = "center";
            plot_context.textBaseline = "middle";
            plot_context.fillText("Select a group and test on the left", PLOT_MARGIN_LEFT+GRAPH_WIDTH/2, PLOT_MARGIN_TOP+GRAPH_HEIGHT/2);
            return;
        }

        // Axes and grid
        plot_context.save();
            let xdom = x_scale.domain();
            let ydom = y_scale.domain();

            plot_context.font = "13px sans-serif";
            plot_context.textAlign = "center";
            plot_context.textBaseline = "top";
            plot_context.fillStyle = "black";

            //
            // X ticks and labels
            //

            const x_tick_format = x_axis.tickFormat();

            // Domain extent
            plot_context.fillText(x_tick_format(xdom[0]), PLOT_MARGIN_LEFT, PLOT_MARGIN_TOP+GRAPH_HEIGHT+10);
            plot_context.fillText(x_tick_format(xdom[1]), PLOT_MARGIN_LEFT+GRAPH_WIDTH, PLOT_MARGIN_TOP+GRAPH_HEIGHT+10);

            // Tick labels
            const x_ticks = x_axis.tickValues();
            x_ticks.forEach(tick => {
                plot_context.fillText(x_tick_format(tick), x_scale(tick), PLOT_MARGIN_TOP+GRAPH_HEIGHT+10);
            });

            // Grid lines
            plot_context.beginPath();
            plot_context.strokeStyle = "lightgrey";
            x_ticks.forEach(tick => {
                const x = x_scale(tick);
                plot_context.moveTo(x, PLOT_MARGIN_TOP);
                plot_context.lineTo(x, PLOT_MARGIN_TOP+GRAPH_HEIGHT);
            })
            plot_context.stroke();

            // X variable
            plot_context.fillText(x_variable.value, PLOT_MARGIN_LEFT+GRAPH_WIDTH/2, PLOT_MARGIN_TOP+GRAPH_HEIGHT+30);

            //
            // Y ticks and labels
            //
            plot_context.textAlign = "right";
            plot_context.textBaseline = "middle";
            plot_context.fillStyle = "black";

            const y_tick_format = d3.format("g");

            plot_context.fillText(y_tick_format(ydom[1]), PLOT_MARGIN_LEFT-10, PLOT_MARGIN_TOP);
            plot_context.fillText(y_tick_format(ydom[0]), PLOT_MARGIN_LEFT-10, PLOT_MARGIN_TOP+GRAPH_HEIGHT);

            let y_ticks = y_axis.tickValues();
            if (y_ticks == null)
                y_ticks = y_scale.ticks.apply(y_scale);

            // Tick labels
            y_ticks.forEach(tick => {
                plot_context.fillText(y_tick_format(tick), PLOT_MARGIN_LEFT-10, y_scale(tick));
            });

            // Grid lines
            plot_context.beginPath();
            plot_context.strokeStyle = "lightgrey";
            y_ticks.forEach(tick => {
                const y = y_scale(tick);
                plot_context.moveTo(PLOT_MARGIN_LEFT, y);
                plot_context.lineTo(PLOT_MARGIN_LEFT+GRAPH_WIDTH, y);
            })
            plot_context.stroke();

            // Y value (rotated)
            const saved_transform = plot_context.getTransform();
            //plot_context.resetTransform();
            //plot_context.scale(window.devicePixelRatio, window.devicePixelRatio);
            plot_context.translate(10, PLOT_MARGIN_TOP+GRAPH_HEIGHT/2);
            plot_context.rotate(-0.5*Math.PI);
            plot_context.textAlign = "center";
            plot_context.textBaseline = "top";
            let y_label = `${y_variable.value} (${y_unit.value})`;
            if (y_logscale.value)
                y_label += " • logarithmic";
            plot_context.fillText(y_label, 0, 0);
            plot_context.setTransform(saved_transform);

        plot_context.restore();

        // Graph
        plot_context.save();

            // Graph-local coordinates
            //plot_context.translate(PLOT_MARGIN_LEFT, PLOT_MARGIN_TOP);
            // XXX todo: x and y scale currently take margins into account. could simply leave those off of the scales and use graph-local coordinates here

            // Graph outline
            plot_context.strokeStyle = "black";
            plot_context.beginPath();
            plot_context.rect(PLOT_MARGIN_LEFT, PLOT_MARGIN_TOP, GRAPH_WIDTH, GRAPH_HEIGHT);
            plot_context.stroke();

            // Lines

            line_groups.forEach(line => {
                // First record defines color for whole line
                // color_func() returns '#rrggbb', append 0xe5 for 0.9 opacity
                const d0 = line[0];
                plot_context.strokeStyle = color_map[color_func(d0)] + 'e5';

                let last_was_failure = false;
                let use_failure_style = false;

                plot_context.setLineDash([]);
                plot_context.beginPath();
                plot_context.lineWidth = 2;
                plot_context.setLineDash([]);
                plot_context.moveTo(x_scale(d0.timestamp), protected_y_scale(+d0.pv_value));

                line.forEach((d,i) => {

                    let need_failure_style = last_was_failure || (d.result != "success");
                    if (need_failure_style != use_failure_style)
                    {
                        // Stroke line up to this point since the style will change
                        plot_context.stroke();

                        // Start new path
                        plot_context.moveTo(x_scale(d.timestamp), protected_y_scale(+d.pv_value));
                        plot_context.beginPath();

                        // Toggle line style (after beginPath)
                        use_failure_style = !use_failure_style;
                        plot_context.setLineDash(use_failure_style ? [2,3] : []);
                        plot_context.lineWidth = use_failure_style ? 1 : 2;
                    }

                    plot_context.lineTo(x_scale(d.timestamp), protected_y_scale(+d.pv_value));

                    last_was_failure = d.result != "success";
                });
                plot_context.stroke();
            })

            // Markers

            plot_context.setLineDash([]);

            filtered_records.forEach(d => {
                plot_context.fillStyle = color_map[color_func(d)];
                // XXX todo: shapes
                // Symbol d => d.result == "success" ? symbol_generator_map[shape_func(d)]() : fail_symbol

                plot_context.translate(x_scale(d.timestamp), protected_y_scale(+d.pv_value));

                if (d.result == "success")
                {
                    const draw_func = symbol_generator_map2[shape_func(d)];
                    draw_func(plot_context);
                }
                else
                    draw_fail_symbol(plot_context);

                plot_context.resetTransform();
                plot_context.scale(window.devicePixelRatio, window.devicePixelRatio);
            });

        plot_context.restore();

        // Title and subtitle
        plot_context.save();
            plot_context.font = "bold 16px sans-serif";
            plot_context.textAlign = "center";
            plot_context.fillStyle = "black";
            plot_context.fillText(title, PLOT_MARGIN_LEFT+GRAPH_WIDTH/2, 20);
            plot_context.fillText(subtitle, PLOT_MARGIN_LEFT+GRAPH_WIDTH/2, 40);
        plot_context.restore();

        // Color and shape legend
        plot_context.save();
            plot_context.translate(PLOT_MARGIN_LEFT+GRAPH_WIDTH+20, PLOT_MARGIN_TOP);
            let y = 0;

            let color_legend_variable = color_variable.value;
            if (color_variable.value != '')
            {
                if (color_variable.value == "system")
                    color_legend_variable = "System";
                else if (color_variable.value == "environment")
                    color_legend_variable = "Environment";
                else if (color_variable.value == "software_stack")
                    color_legend_variable = "Software stack";

                plot_context.font = "bold 14px sans-serif";
                plot_context.textAlign = "left";
                plot_context.textBaseline = "top";
                plot_context.fillStyle = "black";
                plot_context.fillText(color_legend_variable, 0, y);
                y += 30;

                plot_context.font = "14px sans-serif";
                plot_context.textBaseline = "middle";
                color_categories.forEach(value => {
                    let color = color_map[value];

                    plot_context.fillStyle = "black";
                    plot_context.fillText(value != MISSING ? value : "<missing>", legend_color_block_width+8, y);

                    plot_context.beginPath();
                    plot_context.fillStyle = color;
                    plot_context.rect(0, y-0.5*legend_color_block_height, legend_color_block_width, legend_color_block_height);
                    plot_context.fill();

                    y += legend_item_height;
                });

                y += 20;
            }

            let shape_legend_variable = shape_variable.value;
            if (shape_variable.value != '')
            {
                if (shape_variable.value == "system")
                    shape_legend_variable = "System";
                else if (shape_variable.value == "environment")
                    shape_legend_variable = "Environment";
                else if (shape_variable.value == "software_stack")
                    shape_legend_variable = "Software stack";

                plot_context.font = "bold 14px sans-serif";
                plot_context.fillStyle = "black";
                plot_context.fillText(shape_legend_variable, 0, y);
                y += 20;

                plot_context.font = "14px sans-serif";
                plot_context.textBaseline = "middle";
                shape_categories.forEach(value => {
                    let shape_func = symbol_generator_map2[value];

                    plot_context.fillStyle = "black";
                    plot_context.fillText(value != MISSING ? value : "<missing>", legend_color_block_width+8, y);

                    plot_context.strokeStyle = "#999";
                    plot_context.lineWidth = 2;
                    const saved_transform = plot_context.getTransform();
                    plot_context.translate(10, y);
                    shape_func(plot_context, false);
                    plot_context.setTransform(saved_transform);

                    y += legend_item_height;
                });
            }

        plot_context.restore();


        const t1 = new Date().getTime();

        console.log('draw', t0, t1, t1-t0);

        // Debug output
        if (t1 > 0)
        {
            // Helper lines to see canvas size
            plot_context.lineWidth = 1;
            plot_context.strokeStyle = "lightgrey";

            plot_context.beginPath();
            plot_context.moveTo(0, 0);
            plot_context.lineTo(PLOT_WIDTH, PLOT_HEIGHT);
            plot_context.stroke();

            plot_context.beginPath();
            plot_context.moveTo(PLOT_WIDTH, 0);
            plot_context.lineTo(0, PLOT_HEIGHT);
            plot_context.stroke();

            // Drawing and canvas stats
            plot_context.font = "13px sans-serif";
            plot_context.textAlign = "left";
            plot_context.fillStyle = "lightgrey";
            plot_context.fillText(`canvas: ${plot_canvas.width} x ${plot_canvas.height} (${PLOT_WIDTH} x ${PLOT_HEIGHT}) dpr = ${window.devicePixelRatio}`, 10, 10);
            plot_context.fillText(`last draw: ${t1-t0}ms`, 10, 30);
        }
    }

    return {
      store,
      fetching_data, processing_data,
      fetched_records,
      studies, groups, tests, 
      systems, environments, software_stacks,      
      variables,
      unfiltered_parameters, filtered_parameters, occurring_parameter_values,
      study, group, test, start_date, end_date,
      study_changed, group_changed, fetch_records,
      start_date_cleared, end_date_cleared, allow_record_fetch, last_period,
      system, environment, software_stack, 
      x_variable,
      y_variable, y_unit,
      color_variable, shape_variable,
      x_variable_changed, y_variable_changed, color_variable_changed, shape_variable_changed,
      y_logscale, y_zero, y_nice, y_boxplot,
      toggle_y_logscale, toggle_y_zero, toggle_y_nice, toggle_y_boxplot,
      system_filter_changed, environment_filter_changed, software_stack_filter_changed, parameter_filter_changed,      
      plot_container, main_svg,
      setup_plot, update_plot, canvas_draw_plot,
      selected_parameter_filters,
      num_matching_records, num_failed_records, num_filtered_records, num_ignored_records,
      export_svg, export_png, export_jpg,
      instructions,
      missing
    } 

  }, // setup()
})
</script>

// CSS

<style scoped lang="scss">
*{
  box-sizing: border-box;
}
html, body{
  width: 100%;
  height: 100%;
  overflow: hidden;
  padding: 0;
  margin: 0;
  font: sans-serif;
  font-size: 12pt;
}

/*
header{
  display: flex;
  justify-content: left; 
  padding: .5rem;
  gap: 1rem;
  background-color: #eee;
}
.hor{
  display: flex;
  width: 100%;
  height: 100%;
}*/
/*
#app{
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
*/
input{
  width: 100%;
}

input[type="checkbox"]
{
  display: inline-block;
  width: auto;
}

/* placement of plot + brushes */

.gridlayout-wrapper {
    display: grid;
    grid-template-columns: repeat(2, 1fr);    
}

.plot-context {
    width: 100%;
    height: 100%;
}

.x-zoom {
    grid-row: 2;
    grid-column: 2;
    background-color: #fff;
}

.y-zoom {
    grid-row: 1;
    grid-column: 1;
    background-color: #fff;
}

/* Statistics in left column */

.record-stats-card {
    height: 120px;
}

.record-stats {
    font: 13px sans-serif;
}

/* Toggle button */

.disabled-button {
  max-width: 90px;
  max-height: 24px;
  width: 100px;
  height: 24px;
  border-radius: 5px;  
  background-color: #eee;
  display: inline-block;
  line-height: 24px;
  text-align: center;
  -webkit-user-select: none; /* Safari */        
  -moz-user-select: none; /* Firefox */
  -ms-user-select: none; /* IE10+/Edge */
  user-select: none; /* Standard */  
}

.push-button {
  max-height: 24px;
  //width: 100px;
  height: 24px;
  cursor: pointer;
  border-radius: 5px;
  background-color: #ccc;
  display: inline-block;
  line-height: 24px;
  text-align: center;
  -webkit-user-select: none; /* Safari */
  -moz-user-select: none; /* Firefox */
  -ms-user-select: none; /* IE10+/Edge */
  user-select: none; /* Standard */
}

.push-button:hover {
  background-color: rgba(150,150,255,0.7);
}

.toggle-button {
  max-width: 90px;
  max-height: 24px;
  width: 100px;
  height: 24px;
  cursor: pointer;
  border-radius: 5px;  
  background-color: #ccc;
  display: inline-block;
  line-height: 24px;
  text-align: center;
  -webkit-user-select: none; /* Safari */        
  -moz-user-select: none; /* Firefox */
  -ms-user-select: none; /* IE10+/Edge */
  user-select: none; /* Standard */
}

.toggle-button:hover {
  background-color: rgba(150,150,255,0.7);  
}

.toggle-button-active {
  background-color: rgb(40, 167, 69) !important;    
  color: white;
}

/* Status area */

.status-active {
  background: orange;
  color: white;
}

</style>

/* Disabled scoped style, due to issues with D3 elements not picking up the CSS style */

<style>

/* Brush */

rect.selection {
    stroke: black;
    fill: #ddd;
    fill-opacity: 1.0;
}

.brush text {
    font: 13px sans-serif;
    -webkit-user-select: none; /* Safari */
    -moz-user-select: none; /* Firefox */
    -ms-user-select: none; /* IE10+/Edge */
    user-select: none; /* Standard */
}

/* Tooltip */

.tooltip {
    background-color: white;
    border: 1px solid black;
    padding: 5px;
    filter: drop-shadow(0px 0px 10px #b2b2b2);
}

.tooltip-table {
    font-family: sans-serif;
    font-size: 14px;    
}

.tooltip-table tr {
    vertical-align: top;
}

.tooltip-table tr td {
    padding: 2px;
}

</style>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped lang="scss">

.instructions {
    position:absolute;
    top:0rem;
    right:0px;
    margin:0.5rem;
    cursor: pointer;
    user-select: none;
}

.instructions.open {
    background-color: #c0c0c0;
    border-radius: 6px;
    color:#111111;
    z-index:1;
}

.icon {
    width: 24px;
    height: 24px;
}

.scroll {
    max-height: 240px;
    overflow-y: auto;
    margin: 0.1rem;
    padding-right: 15px;
}

</style>
