<template>
  <div class="d-flex w-100 h-100 flex-row flex-grow-1 justify-content-between ps-1">

      <!-- 1st column: plot controls and stats -->
      <div class="d-flex flex-column justify-content-start col-3 m-0 p-0 add-y-scroll-only">

          <!-- Save buttons -->
          <div class="d-flex card row shadow m-0 me-1 p-1">
            <div class="container">
                <div class="instructions col-1 p-0 ms-0" @click="set_instructions('buttons')">
                    <img v-if="instructions == 'buttons'" class="icon" src="@/assets/instructions128active.png"/>
                    <img v-else class="icon" src="@/assets/instructions128.png"/>
                </div>
                <div class="btn-group col-11 ps-2" role="group">
                  <button class="btn btn-sm btn-dark m-0 me-1" @click="export_jpg()">Save to JPG</button>
                  <button class="btn btn-sm btn-dark m-0 me-1" @click="export_png()">Save to PNG</button>
                  <button class="btn btn-sm btn-dark m-0 me-1" :disabled="group == '' || test == ''" @click="copy_test_name()">Copy test name</button>
                  <button class="btn btn-sm btn-dark m-0 me-1" @click="copy_state_url()">Copy state URL</button>
                </div>
              </div>
          </div>

          <!-- Statistics -->
          <div class="d-flex card shadow m-0 me-1 p-1 record-stats record-stats-card">
            <div class="instructions" @click="set_instructions('records')">
                <img v-if="instructions == 'records'" class="icon" src="@/assets/instructions128active.png"/>
                <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>
            <div v-if="!fetching_data && test != ''" class="container">
              <div class="row justify-content-center">
                <label class="me-1 p-0 mb-0 mt-1">{{fetched_records.length}} records retrieved based on test selection in {{(records_retrieval_time/1000).toFixed(3)}}s</label>
              </div>
              <div class="row justify-content-center">
                <label class="me-1 p-0 mb-1 mt-0">({{fetched_record_stats.get('success')}} success, {{fetched_record_stats.get('failed')}} failed, {{fetched_record_stats.get('skipped')}} skipped, {{fetched_record_stats.get('aborted')}} aborted, {{fetched_record_stats.get('other')}} other)</label>
              </div>
              <div class="row justify-content-center">
                <label class="me-1 p-0 mb-0 mt-1" :style="{color: num_matching_records == 0 ? 'red' : 'black'}">{{num_matching_records}} success records matching "{{y_variable}}" performance value</label>
              </div>
              <div class="row justify-content-center">
                <label class="me-1 p-0 mb-0 mt-1" :style="{color: filtered_record_stats.get('count') == 0 ? 'red' : 'black'}">{{filtered_record_stats.get('count')}} records left to be plotted after filtering</label>
              </div>
              <div class="row justify-content-center">
                <label class="me-1 p-0 mb-0 mt-0">({{filtered_record_stats.get('success')}} success, {{filtered_record_stats.get('failed')}} failed, {{filtered_record_stats.get('skipped')}} skipped, {{filtered_record_stats.get('aborted')}} aborted, {{filtered_record_stats.get('other')}} other)</label>
              </div>
              <div v-if="filtered_record_stats.get('count') > 0 && filtered_record_stats.get('success') == 0" class="row justify-content-center">
                <label class="me-1 p-0 mb-0 mt-1" style='color: red'>No filtered records with success result</label>
                <label v-if="x_variable != 'timestamp'" class="me-1 p-0 mb-1 mt-0" style='color: red'>Plot will be empty (X != Time)</label>
              </div>
              <div class="row justify-content-center"><label><p/></label></div>
            </div>
          </div>

          <!-- Test selection -->
          <div class="d-flex card shadow flex-grow-0 m-0 me-1 p-1">
            <label class="me-1 py-2"><b>Test selection</b></label>
            <div class="instructions" @click="set_instructions('test selection')">
                <img v-if="instructions == 'test selection'" class="icon" src="@/assets/instructions128active.png"/>
                <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>
            <div class="container">
                <div class="row">
                    <div class="col-4"><label for="start_date" class="me-1">Start date</label></div>
                    <div class="col-5">
                        <VueDatePicker id="start_date" v-model="start_date" :formats="{input:'dd-MM-yyyy'}" model-type='dd-MM-yyyy'
                            text-input auto-apply  :hide-navigation="['time']"
                            @update:model-value="{ allow_record_fetch = true; last_period = 0; }" />
                    </div>
                    <div class="col-1 ps-0">
                        <div v-if="start_date != ''" class="ms-1 ps-2 pe-2 push-button" @click.stop="start_date_cleared">Clear</div>
                        <label v-else class="me-1">(optional)</label>
                    </div>
                </div>
                <div class="row">
                    <div class="col-4"><label for="end_date" class="me-1">End date</label></div>
                    <div class="col-5">
                        <VueDatePicker id="end_date" v-model="end_date" :formats="{input:'dd-MM-yyyy'}" model-type='dd-MM-yyyy'
                            text-input auto-apply  :hide-navigation="['time']"
                            @update:model-value="{ allow_record_fetch = true; last_period = 0; }" />
                    </div>
                    <div class="col-1 ps-0">
                        <div v-if="end_date != ''" class="ms-1 ps-2 pe-2 push-button" @click.stop="end_date_cleared">Clear</div>
                        <label v-else class="me-1">(optional)</label>
                    </div>
                </div>
                <div class="row">
                    <div class="col-4"><label class="mt-2 me-1">Last ... days</label></div>
                    <div class="ms-3 ps-2 pe-2 mt-2 push-button" :class="{'push-button-active': last_period==7}" @click.stop="set_last_period(7)"><span>7</span></div>
                    <div class="ms-1 ps-2 pe-2 mt-2 push-button" :class="{'push-button-active': last_period==30}" @click.stop="set_last_period(30)"><span>30</span></div>
                    <div class="ms-1 ps-2 pe-2 mt-2 mb-2 push-button" :class="{'push-button-active': last_period==90}" @click.stop="set_last_period(90)"><span>90</span></div>
                    <div class="ms-1 ps-2 pe-2 mt-2 mb-2 push-button" :class="{'push-button-active': last_period==180}" @click.stop="set_last_period(180)"><span>180</span></div>
                    <div class="ms-1 ps-2 pe-2 mt-2 mb-2 push-button" :class="{'push-button-active': last_period==365}" @click.stop="set_last_period(365)"><span>365</span></div>
                </div>
                <div class="row">
                    <div class="col-4"><label class="me-1">Study</label></div>
                    <div class="col-7">
                        <select class="form-select form-select-sm me-2" v-model="study" @change="study_changed_manually">
                            <option :value="''">*</option>
                            <option v-for="item in studies" :key="item.name" v-bind:value="item.name">{{item.name}}</option>
                        </select>
                    </div>
                    <div class="col-1 ps-0"><label>{{1+studies.length}}</label></div>
                </div>
                <div class="row">
                    <div class="col-4"><label class="me-1">Group</label></div>
                    <div class="col-7">
                        <select class="form-select form-select-sm me-2 me-2" v-model="group" @change="group_changed_manually">
                            <option :value="null" disabled>Select a group...</option>
                            <option v-for="item in groups" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.doc_count}})</option>
                        </select>
                    </div>
                    <div class="col-1 ps-0"><label>{{groups.length}}</label></div>
                </div>
                <div class="row">
                    <div class="col-4"><label class="me-1">Test</label></div>
                    <div class="col-7">
                        <select class="form-select form-select-sm me-2" v-model="test" @change="test_changed_manually">
                            <option :value="null" disabled>Select a test...</option>
                            <option v-for="item in tests" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.doc_count}})</option>
                        </select>
                    </div>
                    <div class="col-1 ps-0"><label>{{tests.length}}</label></div>
                </div>
                <div class="row mt-2 mb-2">
                    <div v-if="fetching_data" class="col-12 text-center status-active">
                        <span>Fetching data...</span>
                        <div class="spinner-border spinner-border-sm ms-auto" role="status" aria-hidden="true"></div>
                    </div>
                    <div v-else-if="processing_data" class="col-12 text-center status-active">
                        <span>Processing data...</span>
                        <div class="spinner-border spinner-border-sm ms-auto" role="status" aria-hidden="true"></div>
                    </div>
                    <div v-else-if="group != '' && test != '' && allow_record_fetch" class="col-12 push-button" style="width: 100%" @click.stop="test_changed_manually"><span>Fetch records</span></div>
                    <div v-else class="col-12"><span>&nbsp;</span></div>
                </div>
            </div>
          </div>

          <!-- Plotting -->
          <div class="d-flex card shadow flex-grow-0 m-0 me-1 p-1">
            <label class="me-1 mb-0 py-2"><b>Plotting</b></label>
            <div class="instructions" @click="set_instructions('plotting')">
                <img v-if="instructions == 'plotting'" class="icon" src="@/assets/instructions128active.png"/>
                <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>
            <div class="container">
                <div class="row">
                    <div class="col-4"><label class="me-1">X</label></div>
                    <div class="col-7">
                      <select class="form-select form-select-sm me-2" v-model="x_variable" @change="x_variable_changed">
                        <option value="timestamp">Time</option>
                        <option value="system">System</option>
                        <option value="environment">Environment</option>
                        <option value="software_stack">Software stack</option>
                        <option v-for="item in unfiltered_parameters" :key="item.key" v-bind:value="item.key">{{item.key}}</option>
                      </select>
                    </div>
                    <div class="col-1 ps-0"><label>{{4+unfiltered_parameters.length}}</label></div>
                </div>

                <div class="row">
                    <div class="col-4"><label class="me-1">Y</label></div>
                    <div class="col-7">
                      <select class="form-select form-select-sm me-2" v-model="y_variable" @change="y_variable_changed">
                        <option v-for="item in fetched_variables" :key="item">{{item}}</option>
                      </select>
                    </div>
                    <div class="col-1 ps-0"><label>{{fetched_variables.length}}</label></div>
                </div>

                <div class="row">
                    <div class="col-4"><label class="me-1">Color</label></div>
                    <div class="col-7">
                      <select class="form-select form-select-sm me-2" v-model="color_variable" @change="color_variable_changed">
                        <option :value="''">(unspecified)</option>
                        <option value="system">System</option>
                        <option value="environment">Environment</option>
                        <option value="software_stack">Software stack</option>
                        <option v-for="item in unfiltered_parameters" :key="item.key" v-bind:value="item.key">{{item.key}}</option>
                      </select>
                    </div>
                    <div class="col-1 ps-0"><label>{{1+3+unfiltered_parameters.length}}</label></div>
                </div>

                <div class="row">
                    <div class="col-4"><label class="me-2">Shape</label></div>
                    <div class="col-7">
                      <select class="form-select form-select-sm me-2" v-model="shape_variable" @change="shape_variable_changed">
                        <option :value="''">(unspecified)</option>
                        <option value="system">System</option>
                        <option value="environment">Environment</option>
                        <option value="software_stack">Software stack</option>
                        <option v-for="item in unfiltered_parameters" :key="item.key" v-bind:value="item.key">{{item.key}}</option>
                      </select>
                    </div>
                    <div class="col-1 ps-0"><label>{{1+3+unfiltered_parameters.length}}</label></div>
                </div>

                <div class="row m-2 justify-content-center">
                    <div class="col-12 m-0 p-0">
                         <div :class="{ 'toggle-button-active' : y_nice }" class="ms-1 toggle-button" @click.stop="toggle_y_nice">Nice</div>

                         <div v-if="y_logscale" class="ms-1 disabled-button">&nbsp;</div>
                         <div v-else :class="{ 'toggle-button-active' : y_zero }" class="ms-1 toggle-button" @click.stop="toggle_y_zero">Zero</div>

                         <div v-if="x_variable == 'timestamp'" class="ms-1 disabled-button">&nbsp;</div>
                         <div v-else :class="{ 'toggle-button-active' : y_boxplot }" class="ms-1 toggle-button" @click.stop="toggle_y_boxplot">Box plot</div>

                         <div v-if="y_percentage_mode" class="ms-1 disabled-button">&nbsp;</div>
                         <div v-else :class="{ 'toggle-button-active' : y_logscale }" class="ms-1 toggle-button" @click.stop="toggle_y_logscale">Log</div>

                         <div v-if="selected_record == null || y_logscale" class="ms-1 disabled-button" style="width: 30px">&nbsp;</div>
                         <div v-else :class="{ 'toggle-button-active' : y_percentage_mode }" class="ms-1 toggle-button" style="width: 30px" @click.stop="toggle_y_percentage_mode">%</div>
                    </div>
                </div>

            </div>
          </div>

          <!-- Filtering -->
          <div class="d-flex card shadow flex-grow-0 m-0 me-1 p-1">
            <label class="me-1 py-2"><b>Filtering</b></label>
            <div class="instructions" @click="set_instructions('filtering')">
                <img v-if="instructions == 'filtering'" class="icon" src="@/assets/instructions128active.png"/>
                <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>
            <div class="container">
                <div class="row align-items-center">
                    <div class="col-4"><label class="me-1 p-2">System</label></div>
                    <div class="col-6">
                        <multiselect v-if="matching_system_values.length > 1"
                            class="me-2" v-model="system" @select="system_filter_changed" @remove="system_filter_changed"
                            :options="matching_system_values" :multiple="true" selectLabel="" deselectLabel="" placeholder="Search or add">
                            <!-- Always shows selection as tags, can change with local template. See https://github.com/shentao/vue-multiselect/issues/1718 -->
                            <!-- <template v-slot:selection><span class="multiselect__single" v-if="system.length">{{ system.length }} options selected</span></template> -->
                        </multiselect>
                        <label v-else class="py-2">{{matching_system_values.values[0]}}</label>
                    </div>
                    <div class="col-1">&nbsp;</div>
                    <div class="col-1 ps-1 text-align-right"><label>{{matching_system_values.length}}</label></div>
                </div>

                <div class="row align-items-center">
                    <div class="col-4"><label class="me-1 p-2">Environment</label></div>
                    <div class="col-6">
                        <multiselect v-if="matching_environment_values.length > 1"
                            class="me-2" v-model="environment" @select="environment_filter_changed" @remove="environment_filter_changed"
                            :options="matching_environment_values" :multiple="true" selectLabel="" deselectLabel="" placeholder="Search or add">
                        </multiselect>
                        <label v-else class="py-2">{{matching_environment_values[0]}}</label>
                    </div>
                    <div class="col-1">&nbsp;</div>
                    <div class="col-1 ps-1 text-align-right"><label>{{matching_environment_values.length}}</label></div>
                </div>

                <div class="row align-items-center">
                    <div class="col-4"><label class="me-1 p-2">Software Stack</label></div>
                    <div class="col-6">
                        <multiselect v-if="matching_software_stack_values.length > 1 || have_production_software_stack"
                            class="me-2" v-model="software_stack" @select="software_stack_filter_changed" @remove="software_stack_filter_changed"
                            :options="matching_software_stack_values" :multiple="true" selectLabel="" deselectLabel="" placeholder="Search or add">
                        </multiselect>
                        <!-- xxx production -->
                        <label v-else class="py-2">{{matching_software_stack_values[0]}}</label>
                    </div>
                    <div class="col-1">&nbsp;</div>
                    <div class="col-1 ps-1 text-align-right"><label>{{matching_software_stack_values.length}}</label></div>
                </div>

                <!-- Available parameters are dynamic per test, possibly further reduced by filtering down to a subset. But currently
                we always show all parameters from the unfiltered records, even if some parameters (or parameter values) might not
                be present in the record subset shown. A further complexity is that some parameter values might be missing on
                records (e.g. test got updated at some point to add a parameter), which can also be filtered on. -->
                <div class="row align-items-center" v-for="parameter in unfiltered_parameters" :key=parameter.key>
                    <div class="col-4"><label class="me-1 p-2">{{clamp_string_middle(parameter.key,24)}}</label></div>
                    <div class="col-6">
                        <multiselect :id="parameter.key" v-if="parameter.values.length > 1 || parameter.has_missing"
                            class="me-2" :modelValue="selected_parameter_filters.get(parameter.key)"
                            @update:modelValue="value => parameter_filter_changed(value, parameter.key)"
                            :options="parameter.values" :multiple="true" selectLabel="" deselectLabel="" placeholder="Search or add">
                        </multiselect>
                        <label v-else class="py-2">{{parameter.values.length == 1 ? parameter.values[0] : ""}}</label>
                    </div>
                    <div v-if="x_is_timestamp() && (parameter.values.length > 1 || parameter.has_missing)" class="col-1">
                        <span class="small-toggle-button ps-2 pe-2" :class="{ 'small-toggle-button-active' : !ignored_grouping_parameters.has(parameter.key) }"
                            @click.stop="toggle_ignore_parameter(parameter.key)">G</span></div>
                    <div v-else class="col-1">&nbsp;&nbsp;&nbsp;</div>
                    <div class="col-1 ps-1 text-align-right"><label>{{parameter.values.length > 1000 ? `${(parameter.values.length/1000).toFixed(0)}K` : parameter.values.length}}</label></div>
                </div>
            </div>
          </div>

          <!--div id="clipboard" class="d-flex card shadow m-1 p-0">
            <a :href="$options.api_server + clipboard_path">{{clipboard_path}}</a>
          </div-->
      </div>

      <!-- 2nd column: main plot and help/selection/info -->
      <div class="d-flex flex-column justify-content-start flex-grow-1 h-100 m-0 p-0 col-9">

        <div id='view-container' class="d-flex card shadow flex-grow-1 m-0 p-1 w-100 h-100 vh-73">
            <div class="instructions" @click="set_instructions('plot')">
              <img v-if="instructions == 'plot'" class="icon" src="@/assets/instructions128active.png"/>
              <img v-else class="icon" src="@/assets/instructions128.png"/>
            </div>
            <canvas id='view-canvas' class='view-canvas' width=256 height=256 tabindex='0'></canvas>
        </div>

        <div class="tab-content d-flex card shadow flex-grow-1 m-0 mt-1 p-0 w-100 h-100 vh-26">

            <!-- Tab buttons -->
            <div class="nav nav-tabs" id="nav-tab" role="tablist">
                <button class="nav-link" id="nav-tab-selection" data-bs-toggle="tab" data-bs-target="#tab-selection" type="button" role="tab"
                    aria-controls="tab-selection" aria-selected="false">Selection</button>
                <button class="nav-link" id="nav-tab-logoutput" data-bs-toggle="tab" data-bs-target="#tab-logoutput" type="button" role="tab"
                    aria-controls="tab-logoutput" aria-selected="false">Messages ({{log_messages.length}})</button>
                <button class="nav-link active" id="nav-tab-help" data-bs-toggle="tab" data-bs-target="#tab-help" type="button" role="tab"
                    aria-controls="tab-help" aria-selected="true">Help</button>
            </div>

            <!-- Tab content -->
            <div class="tab-content add-y-scroll-only" id="tab-content">
                <!-- Help -->
                <div class="tab-pane show active ps-3 pt-2 pe-3" id="tab-help" role="tabpanel" aria-labelledby="tab-help">
                    <div v-if='instructions == ""' class="row">
                        <div class="col col-5 text-start">
                            Basic usage:<br/>
                            <ol>
                                <li>Select a <b>Group</b> and <b>Test</b> under <i>Test selection</i></li>
                                <li>Optionally adjust the time period inspected (press <b>Fetch records</b> to refetch the data)</li>
                                <li>Under <i>Plotting</i> select the <b>Y</b> value to display</li>
                                <li>Change the values used for <b>Color</b> and <b>Shape</b> for displaying data points, as needed</li>
                                <li><b>Nice</b>, <b>Zero</b> and <b>Log</b> influence the Y axis of the plot</li>
                                <li>Under <b>Filtering</b> a subset of the currently loaded data can be selected.</li>
                            </ol>
                            The plot will update automatically when changing options.
                        </div>
                        <div class="col col-5 text-start">
                            <ul>
                                <li>Mouse <b>wheel</b> while over the plot zooms the horizontal axis, <b>Shift+wheel</b> zooms the vertical axis</li>
                                <li>When zoomed, <b>mouse right button</b> drags the plot</li>
                                <li><b>Hover</b> over a data point to show details. <b>Click</b> to select it.</li>
                                <li>When zoomed in, drag the light-grey <b>sliders</b> (cursor ✋) on the zoom bars left of and below the plot to translate</li>
                                <li>Drag the dark-grey ▶ handles (cursor ⇔) to change one zoom range endpoint</li>
                                <li>Click the white area of a zoom bar (cursor +) to reset the zoom</li>
                            </ul>
                        </div>
                        <div class="col col-2 text-start">
                            Press the <img class="icon" src="/src/assets/instructions128.png"> button in the top left of each area to get more detailed instructions.
                            <br/><br/>
                            The current plot can be saved to image using the <b>Save to</b> buttons in the top left.
                        </div>
                    </div>
                    <div v-else-if='instructions == "buttons"' class="row">
                        <div class="col col-5 text-start">
                            <p>The <b>Save to JPG</b> and <b>Save to PNG</b> buttons save the current plot to an image file.</p>
                            <p>The <b>Copy state URL</b> button creates a URL that captures the current state of the dashboard controls and copies it to the clipboard. <b>Note that not all state elements are captured (yet), but many useful ones are.</b> Currently missing: selected record, last X days (but start/end date is captured), plot zoom, percentage mode and grouping (G) settings.</p>
                        </div>
                    </div>
                    <div v-else-if="instructions == 'records'" class="row">
                        <div class="col col-4 text-start">
                            <p>The top-most panel shows a number of <b>statistics</b> for the currently loaded test data.</p>
                            <p>The <b>Group</b> and <b>Test</b> (with <b>Study</b>) determines the data retrieved.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p>From the retrieved data, records having a value for currently selected <b>Y</b> variable are kept. In some cases it will be reported that a number of records was ignored due to containing null or NaN values for the currently selected Y variable.</p>
                            <p>Records for tests that failed, were skipped or aborted, are also kept. These are displayed with an <code>X</code> marker in the plot.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p>Finally, the chosen filtering is applied. The number of test records <code>left after filtering</code> indicates how many data points are actually being plotted.</p>
                        </div>
                    </div>
                    <div v-else-if="instructions == 'test selection'" class="row">
                        <div class="col col-4 text-start">
                            <p>The settings in the <b>Test selection</b> panel control which test records are retrieved from the Reframe database.</p>
                            <p><code>Group</code> is the test group to query, <code>Test</code> is the specific test <i>within</i> the selected group. The number listed in parentheses with a group/test entry in the drop-down boxes is the number of available test records. The <code>Study</code> selection can be used to access specific sets of test results.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p>The optional <code>Start date</code> and <code>End date</code> settings can be used to only retrieve records for a specific date range. Both settings specify an inclusive end point on the date range and are in local time. The <code>Last ... days</code> buttons allow easy setting of the date range to retrieve the most recent data points.</p>
                            <p>Based on the selection made all test records matching that selection will be retrieved from the database. You can further reduce the data points shown using the <b>Filtering</b> panel.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p>As you might want to set multiple options before querying the database - which can take a few seconds - the only time data is retrieved automatically is when the <code>Test</code> value is changed. For other changes a <code>Fetch records</code> button will be shown after a change is made, which needs to be clicked to retrieve the changed selection of records. The plot will update automatically after the data has been fetched. </p>
                        </div>
                    </div>
                    <div v-else-if="instructions == 'plotting'" class="row">
                        <div class="col col-4 text-start">
                            <p>The <b>Plotting</b> panel controls how the loaded data points are plotted in the graph area on the right.</p>

                            <p><b>X</b> determines the variable used on the X axis. <i>Time</i>, <i>System</i>, <i>Environment</i> and <i>Software stack</i> are always available, but some tests also provide one or more test-specific parameters. When <i>Time</i> is selected the data points will be shown in lines, linking up data points that used the same test configuration (system, environment, parameters, etc).</p>

                            <p>When a variable other than Time is selected (e.g. System) each value occurring for that variable will be placed on a specific position on the X axis and individual data points are plotted near this X value, in a so-called "bee-swarm" plot. This type of plot can give an indication of data point distribution.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p><b>Y</b> determines the variable that is plotted on the Y axis. The values available are determined by the performance variables of the data points that are loaded. Note that within the currently loaded dataset the number of data points plotted can be different depending on the Y value chosen, since not all records will have the same performance variables set.</p>

                            <p>The <b>Nice</b> option is enabled by default and expands the Y value range shown to nice round numbers. When disabled, the Y value range covers the actual data range (but also see Zero below).</p>

                            <p>The <b>Zero</b> option can be enabled to force the minimum value shown on the Y axis to be zero. Note that enabling logarithmic scale will disable the Zero option.</p>

                            <p>The <b>Log</b> option can be enabled to use a logarithmic scale in Y instead of a linear one.</p>

                            <p>The <b>%</b> option is only available when a record is selected (by clicking on a data point). When enabled the Y axis scale shows the percentage change relative to the Y value of the selected record.</p>

                            <p>When an X value other than Time is selected the option <b>Box plot</b> can be used to show overall data point statistics instead of the individual points, in the form of minimum-Q1-median-Q3-maximum.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p>The <b>Color</b> selection controls which variable is used to color data points and lines. Note that we use a consistent color mapping for System and Environment values (e.g. values for <code>snellius:gpu</code> are always shown using the same green color).</p>

                            <p>The <b>Shape</b> selection controls which variable is used to for data point symbols (circle, diamond, etc).</p>
                        </div>
                    </div>
                    <div v-else-if='instructions == "plot"' class="row">
                        <div class="col col-4 text-start">
                            <p>The <b>Graph Area</b> shows a plot of the data points loaded, with any filtering applied. It is controlled by the options selected in the panels on the left.</p>
                            <p>A failed test is shown as an <b>✕</b>, a skipped or aborted test as an <b>S</b> or <b>A</b> in a rectangle, respectively. The marker shape for a successful test depends on the <b>Shape</b> setting.</p>
                            <p>Lines are drawn through data points that have the same values for all test parameters.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p><b>Hovering</b> over each data point shows underlying data, such as exact timestamp and Y value, the Reframe testcase ID, but also all the test-specific parameter values. When you <b>click</b> on a data point you select it, showing its data in this panel.</p>
                            <p>You can <b>zoom in X</b> by using the mousewheel while the mouse cursor is in the plot. You can <b>zoom in Y</b> by using SHIFT+mousewheel.
                            When zoomed in you can <b>drag the current view</b> by while holding right mousebutton down.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p>The <b>zoom bars</b> shown to the left and bottom of the plot indicate what part of the full X and Y domain is currently visible. The grey rectangles on the zoom bars can be dragged to <b>change the currently selected range</b> (hand mouse cursor).</p>
                            <p>To <b>reset the zoom</b> on an axes to the full value extent click anywhere in the white area of the corresponding zoom bar (<code>+</code> mouse cursor).</p>
                        </div>
                    </div>
                    <div v-else-if="instructions == 'filtering'" class="row">
                        <div class="col col-4 text-start">
                            <p>The  <b>Filtering</b> panel can be used to focus on a specific subset of the loaded test results, filtering out data points not matching the selected filter options. Filter options for <i>System</i>, <i>Environment</i> and <i>Software Stack</i> are always available, additional options are determined by the <b>test parameters</b> present on the records loaded.</p>

                            <p>The number right of the filter drop-down boxes shows the number of values present for that test parameter. Single values will be shown as text directly, without a selection drop-down box.</p>

                        </div>
                        <div class="col col-4 text-start">
                            <p>When no filter option is set for a parameter no filtering is applied, i.e. all records included. Otherwise, only data points matching the specific value(s) selected for a parameter are included (logical OR of all selected values). The filter options set <i>over all parameters</i> are combined in a logical AND-based fashion.</p>
                            <p>A special selection that can be available for a parameter is <code>&lt;missing&gt;</code>, which filters on records missing a value for that parameter.</p>
                        </div>
                        <div class="col col-4 text-start">
                            <p>The <code>G</code> button to the right of a parameter drop-down box controls the inclusion of that parameter for line grouping. Lines in the plot are created by grouping together all data points that have the same values for all parameters, followed by sorting the data points in each group by timestamp, and drawing the lines. Sometimes, you might want to ignore certain parameters in this grouping. For example, to ignore the "maint" value for line grouping toggle the <code>G</code> button to the off (grey) position.</p>
                        </div>
                    </div>
                </div>

                <!-- Selection -->
                <div class="tab-pane p-2 justify-content-start" id="tab-selection" role="tabpanel" aria-labelledby="tab-selection">
                    <div v-if="selected_record != null" add-y-scroll-only>
                        <div class="row m-1">
                            <div class="col col-3 text-start">
                                <div class="row">
                                    <div class="col-3"><label class="mr-1"><b>Local</b></label></div>
                                    <div class="col-9 pb-0">{{format_selection_timestamp_local(selected_record.timestamp)}}</div>
                                </div>
                                <div class="row">
                                    <div class="col-3"><label class="mr-1"><b>UTC</b></label></div>
                                    <div class="col-9 pb-0">{{format_selection_timestamp_utc(selected_record.timestamp)}}</div>
                                </div>
                                <div class="row">
                                    <div class="col-3"><label class="mr-1"><b>ID</b></label></div>
                                    <div class="col-9">{{selected_record.id}}</div>
                                </div>
                                <div v-if="selected_record.hash" class="row">
                                    <div class="col-3"><label class="mr-1"><b>Hash</b></label></div>
                                    <div class="col-9">{{selected_record.hash}}</div>
                                </div>
                                <div class="row">
                                    <div class="col-3"><b>Nodes</b></div>
                                    <div v-if="selected_record.nodes && selected_record.nodes.length > 0" class="col-9">{{selected_record.nodes.join(", ")}}</div>
                                    <div v-else class="col-9">(unknown)</div>
                                </div>
                                <div class="row">
                                    <div class="ms-1 ps-2 pe-2 mt-2 push-button" @click="clear_selection()"><span>Clear selection</span></div>
                                </div>
                            </div>

                            <div class="col col-3 text-start">
                                <div class="row">
                                    <div class="col-6"><label class="mr-1"><b>System</b></label></div>
                                    <div class="col-6">{{selected_record.system}}</div>
                                </div>
                                <div class="row">
                                    <div class="col-6"><label class="mr-1"><b>Environment</b></label></div>
                                    <div class="col-6">{{selected_record.environment}}</div>
                                </div>
                                <div class="row">
                                    <div class="col-6"><label class="mr-1"><b>Software stack</b></label></div>
                                    <div class="col-6">{{selected_record.software_stack}}{{selected_record.is_production_software_stack ? " (production)" : ""}}</div>
                                </div>
                                <!-- sort by name -->
                                <div v-for="tp in selected_record.test_parameters.toSorted((a,b) => a.name.localeCompare(b.name))" class="row">
                                    <div class="col-6"><label class="mr-1"><b>{{clamp_string_middle(tp.name,24)}}</b></label></div>
                                    <!-- would like to format number values in a better way -->
                                    <div class="col-6"><label class="mr-1">{{tp.value}}</label></div>
                                </div>
                            </div>

                            <div v-if="[DisplayStyle.Success, DisplayStyle.Missing, DisplayStyle.Null].includes(selected_record.display)" class="col col-3 text-start">
                                <div class="row">
                                    <div class="col-6 pb-0"><label class="mr-1"><b>Result</b></label></div>
                                    <div class="col-6"><label class="mr-1">{{selected_record.result}}</label></div>
                                </div>
                                <div v-for="pv in selected_record.performance_variables.filter((pv) => pv.name.substr(0,5) != 'time_').toSorted((a,b) => a.name.localeCompare(b.name))" class="row">
                                    <div class="col-6"><label class="mr-1"><b>{{clamp_string_middle(pv.name,26)}}</b></label></div>
                                    <div v-if="pv.value == MISSING" class="col-6">
                                        <label class="mr-1" style="color: red">missing</label>
                                    </div>
                                    <div v-else-if="pv.value == null" class="col-6">
                                        <label class="mr-1" style="color: red">null</label>
                                    </div>
                                    <div v-else class="col-6">
                                        <label class="mr-1">{{format_value(pv.value)}} {{pv.unit != "(unitless)" ? pv.unit : ""}}</label>
                                    </div>
                                </div>
                            </div>
                            <div v-else class="col col-3 text-start">
                                <div class="row">
                                    <div class="col-4 pb-0"><label class="mr-1"><b>Result</b></label></div>
                                    <div class="col-8"><label class="mr-1" style="color: red">{{selected_record.result}}</label></div>
                                </div>
                                <div v-if="selected_record.fail_phase" class="row" >
                                    <div class="col-4 pb-0"><label class="mr-1"><b>Fail phase</b></label></div>
                                    <div class="col-8"><label class="mr-1" style="color: red">{{selected_record.fail_phase}}</label></div>
                                </div>
                                <div v-if="selected_record.fail_reason" class="row" >
                                    <div class="col-4 pb-0"><label class="mr-1"><b>Fail reason</b></label></div>
                                    <div class="col-8"><label class="mr-1" style="color: red">{{clamp_string(selected_record.fail_reason,128)}}</label></div>
                                </div>
                            </div>

                            <div class="col col-3 text-start">
                                <div v-if="selected_record.description">
                                    <div class="row">
                                        <div v-if="selected_record.git_link" class="col-12 text-start"><i>{{clamp_string(selected_record.description,128)}}</i> <a target="_blank" :href="selected_record.git_link">(code)</a></div>
                                        <div v-else class="col col-12 text-start"><i>{{clamp_string(selected_record.description,128)}}</i></div>
                                    </div>
                                    <div class="row">&nbsp;</div>
                                    <div v-if="selected_record.test_suite_version || selected_record.test_suite_branch" class="row">
                                        <div class="col-4"><label class="mr-1"><b>Test suite</b></label></div>
                                        <div class="col-8">{{selected_record.test_suite_version ? selected_record.test_suite_version : ""}} (branch {{selected_record.test_suite_branch ? selected_record.test_suite_branch : ""}})</div>
                                    </div>
                                </div>
                                <div v-if="selected_record.maintainers && selected_record.maintainers.length > 0" class="row">
                                    <div class="col-4"><label class="mr-1"><b>Maintainers</b></label></div>
                                    <div class="col-8">{{selected_record.maintainers.join(", ")}}</div>
                                </div>
                                <div v-if="selected_record.tags" class="row">
                                    <div class="col-4"><label class="mr-1"><b>Tags</b></label></div>
                                    <div class="col-8">{{selected_record.tags.join(", ")}}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div v-else class="p-2 text-start">
                        No data point selected
                    </div>
                </div>

                <!-- Log output -->
                <div class="tab-pane p-2 justify-content-start" id="tab-logoutput" role="tabpanel" aria-labelledby="tab-logoutput">
                    <div id='log-output' class="p-2 text-start">
                        <span v-for="msg in log_messages" :style="{'color': LOG_OUTPUT_COLORS[msg.level]}">
                            {{ msg.timestamp }} - {{ msg.msg }}<br/>
                        </span>
                    </div>
                </div>
            </div>
        </div>
      </div>
  </div>
</template>

<script setup lang="ts">

import { computed, Ref, ref, ComputedRef, onMounted, toRaw, isReactive, nextTick } from 'vue';
import { useStore } from 'vuex';
import Multiselect from 'vue-multiselect';
import { VueDatePicker } from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';
import * as d3 from "d3";
import pkg from 'file-saver';
const {saveAs} = pkg;
import { ReframeItem,  ReframeStudy, Record, ParameterConfig, DisplayStyle, sort_eessi_scale_values } from '../store/ReframeModule'
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
//import timezone from 'dayjs/plugin/timezone';

// Enable UTC plugin
dayjs.extend(utc);
//dayjs.extend(timezone);
//console.log('User timezone (guess)', dayjs.tz.guess());

const SELECTION_FORMAT_DATE = d3.timeFormat("%a %d/%m/%Y");
const SELECTION_FORMAT_TIME = d3.timeFormat("%H:%M:%S.%L");

const TOOLTIP_FORMAT_DATETIME_LOCAL = d3.timeFormat("%a %d/%m/%Y &bull; %H:%M:%S.%L (local)");
const TOOLTIP_FORMAT_DATETIME_UTC = d3.utcFormat("%a %d/%m/%Y &bull; %H:%M:%S.%L (UTC)");

const SELECTION_FORMAT_DATETIME_LOCAL = d3.timeFormat("%a %d/%m/%Y • %H:%M:%S.%L");
const SELECTION_FORMAT_DATETIME_UTC = d3.utcFormat("%a %d/%m/%Y • %H:%M:%S.%L");

//const BRUSH_TIME_FORMAT = d3.timeFormat('%d/%m/%y %H:%M');
const VALUE_FORMAT = new Intl.NumberFormat('en-US');      // 1,000,000.123

const DEBUG_PLOT = false;

// Can't directly plot zero when in log-scale, so substitute a really small value.
const LOGSCALE_ZERO = 1e-3;
// Sentinel value to indicate a missing test parameter on a record.
// This isn't entirely optimal, as there is a very small chance this
// is used as a valid value.
const MISSING = "<missing>";
// Used as Y value for segments of test records that all failed (and so
// no sensible Y performance value is available)
const FAILED_Y_VALUE = LOGSCALE_ZERO;

const store = useStore()
const studies : ComputedRef<Array<ReframeStudy>> = computed(()=>store.state.reframe.studies)
const groups : ComputedRef<Array<ReframeItem>> = computed(()=>store.state.reframe.groups)
const tests : ComputedRef<Array<ReframeItem>> = computed(()=>store.state.reframe.tests)
const fetching_data = computed(()=>store.state.reframe.fetchingData)
const fetched_records : ComputedRef<Array<Record>> = computed(()=>store.state.reframe.currentRecords)
const fetched_records_date_range : ComputedRef<Array<Date>> = computed(()=>store.state.reframe.currentRecordDateRange)
const records_retrieval_time : ComputedRef<number> = computed(()=>store.state.reframe.retrievalTime)
const fetched_systems : ComputedRef<Array<string>> = computed(()=>store.state.reframe.systems)
const fetched_environments : ComputedRef<Array<string>> = computed(()=>store.state.reframe.environments)
const fetched_software_stacks : ComputedRef<Array<string>> = computed(()=>store.state.reframe.software_stacks)
const fetched_variables : ComputedRef<Array<string>> = computed(()=>store.state.reframe.variables)
// The set of parameters that occurs in at least one record, including the values occurring for them.
// Some records might not have all of these parameters set.
const unfiltered_parameters : ComputedRef<Array<ParameterConfig>> = computed(()=>store.state.reframe.parameters)
// The set of parameters that occurs at least once in *a filtered* record,
// as controlled by the current filtering. Some filtered records might not have all of these parameters set.
const filtered_parameters = ref([]);
const num_matching_records = ref(0);
const num_filtered_records = ref(0);
const fetched_record_stats = ref(new Map<string, number>());
const filtered_record_stats = ref(new Map<string, number>());
const processing_data = ref(false);
const allow_record_fetch = ref(false);
const study = ref('default')
const group = ref('')
const test = ref('')
const start_date = ref('')  // Local timezone
const end_date = ref('')
const last_period = ref(0)
const system = ref([])
const environment = ref([])
const software_stack = ref(['production'])
const y_variable = ref('')
const y_unit = ref('');
const x_variable = ref('timestamp')
const y_logscale = ref(false)
const y_zero = ref(false)
const y_nice = ref(true)
const y_percentage_mode = ref(false)
const y_boxplot = ref(false)
const color_variable = ref('system')
const shape_variable = ref('environment')
const selected_parameter_filters = ref(new Map<string, Array<string|number>>());
const ignored_grouping_parameters = ref(new Set<string>());
const instructions = ref("");

// Well-defined (and fixed) colors per system node type and environment, for consistency and easy interpretation
const SYSTEM_TYPE_COLORS = {
    'snellius:rome'     : '#377eb8',
    'snellius:genoa'    : '#00cbcc',
    'snellius:fat_rome' : '#285b85',
    'snellius:fat_genoa': '#00a7a8',
    'snellius:gpu_a100' : '#049000',
    'snellius:gpu_h100' : '#19e81b',
    'snellius:himem_4tb': '#ff8000',
    'snellius:himem_8tb': '#e41a1c',
    'lumi:standard'     : '#da008c'
};

// XXX assumes we won't plot eb-foss and eb-foss-mpi in the same graph, as they use the same color
const ENVIRONMENT_TYPE_COLORS = {
    'eb-foss'       : '#5cb200',
    'eb-foss-mpi'   : '#5cb200',
    'eb-intel'      : '#0068b5',
    'eb-intel-mpi'  : '#0068b5'
};

const MISSING_COLOR = '#ff00ff';

// View is the full area of the visible canvas, including axes, ticks, labels, grid, title and subtitle, legends.
// On-screen (visible) size! Not the offscreen size scaled by devicePixelRatio that is rendered
// Initial size
let VIEW_WIDTH = 1280;
let VIEW_HEIGHT = 600;

// Margins
const VIEW_MARGIN_TOP = 68;
let VIEW_MARGIN_BOTTOM = 100;       // Gets set based on the need for rotated X labels
const VIEW_MARGIN_LEFT = 160;
let VIEW_MARGIN_RIGHT = 220;        // Gets updated in response to parameter string changes when loading new dataset

const LEGEND_MARGIN_LEFT = 20;
const LEGEND_BLOCK_TEXT_SEPARATION = 8; // Distance between legend color block and text label to the right of it

// Graph is the actual graphical elements making up the plot, i.e. data point markers and lines
let GRAPH_WIDTH = VIEW_WIDTH - VIEW_MARGIN_LEFT - VIEW_MARGIN_RIGHT;
let GRAPH_HEIGHT = VIEW_HEIGHT - VIEW_MARGIN_BOTTOM - VIEW_MARGIN_TOP;

// Zoom brushes
const BRUSH_HANDLE_WIDTH = 12;
const BRUSH_HANDLE_COLOR = "grey";
const BRUSH_COLOR = "lightgrey";
const BRUSH_OUTLINE = "black";

// Fonts
const TITLE_FONT = "bold 16px sans-serif";
const SUBTITLES_FONT = "bold 13px sans-serif";
const XY_LABEL_FONT = "16px sans-serif";
const TICK_LABEL_FONT = "13px sans-serif";
const LEGEND_TITLE_FONT = "bold 13px sans-serif"
const LEGEND_ENTRY_FONT = "13px sans-serif";
const EMPTY_PLOT_FONT = "16px sans-serif";
const SPECIAL_MARKER_FONT = "bold 12px sans-serif";

// Symbol markers for data points

// Area in square pixels
const SYMBOL_SIZE = 60;

function symbol_triangle_down(size)
{
    const SQRT3 = Math.sqrt(3);
    const y = -Math.sqrt(size / (SQRT3 * 3));
    return function(ctx) {
        ctx.moveTo(0, -y*2);
        ctx.lineTo(-SQRT3*y, y);
        ctx.lineTo(SQRT3*y, y);
        ctx.closePath();
    };
}

function symbol_triangle_left(size)
{
    const SQRT3 = Math.sqrt(3);
    const x = Math.sqrt(size / (SQRT3 * 3));
    return function(ctx) {
        ctx.moveTo(-x*2, 0);
        ctx.lineTo(x, -SQRT3*x);
        ctx.lineTo(x, SQRT3*x);
        ctx.closePath();
    };
}

function symbol_triangle_right(size)
{
    const SQRT3 = Math.sqrt(3);
    const x = Math.sqrt(size / (SQRT3 * 3));
    return function(ctx) {
        ctx.moveTo(x*2, 0);
        ctx.lineTo(-x, -SQRT3*x);
        ctx.lineTo(-x, SQRT3*x);
        ctx.closePath();
    };
}

// This probably uses an implementation detail of D3, but we don't expect it to change anytime soon
// Apparently, the list for d3.symbolsStroke in https://d3js.org/d3-shape/symbol#symbolsStroke
// is wrong, see https://github.com/d3/d3-shape/blob/main/src/symbol.js#L29 for the actual list
const SYMBOL_ORDER = [
    ctx => d3.symbolsFill[0].draw(ctx, SYMBOL_SIZE),    // Circle
    ctx => d3.symbolsFill[5].draw(ctx, SYMBOL_SIZE),    // Triangle up
    ctx => d3.symbolsFill[1].draw(ctx, SYMBOL_SIZE),    // Cross (thick +)
    //ctx => d3.symbolsStroke[1].draw(ctx, SYMBOL_SIZE),  // Plus (thin)  XXX can't stroke
    ctx => d3.symbolsFill[3].draw(ctx, SYMBOL_SIZE),    // Square
    //ctx => d3.symbolsStroke[4].draw(ctx, SYMBOL_SIZE),  // Asterisk XXX really can't stroke
    ctx => d3.symbolsFill[6].draw(ctx, SYMBOL_SIZE),    // Wye
    symbol_triangle_down(SYMBOL_SIZE),                  // Triangle down
    symbol_triangle_left(SYMBOL_SIZE),                  // Triangle left
    ctx => d3.symbolsStroke[5].draw(ctx, SYMBOL_SIZE),  // Diamond2
    symbol_triangle_right(SYMBOL_SIZE),                 // Triangle right
    ctx => d3.symbolsFill[4].draw(ctx, SYMBOL_SIZE),    // Star
    ctx => d3.symbolsFill[2].draw(ctx, SYMBOL_SIZE),    // Diamond
];

let symbol_generator_map = {};

// Large X
function draw_symbol_failed(ctx)
{
    const L = 15;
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

// Letter/symbol in a rectangle
function draw_symbol_special(ctx, style)
{
    const S = 15;

    ctx.beginPath();
    ctx.rect(-S/2, -S/2, S, S);
    ctx.stroke();

    let s = "";
    if (style == DisplayStyle.Unknown)
        s = "?";
    else if (style == DisplayStyle.Missing)
        s = "M";
    else if (style == DisplayStyle.Skipped)
        s = "S";
    else if (style == DisplayStyle.Aborted)
        s = "A";
    else if (style == DisplayStyle.Null)
        s = "N";

    ctx.font = SPECIAL_MARKER_FONT;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(s, 0, 0);
}

const LEGEND_ITEM_HEIGHT = 20;
const LEGEND_COLOR_BLOCK_WIDTH = 16;
const LEGEND_COLOR_BLOCK_HEIGHT = 5;

let title = "", subtitle = "", data_subtitle = "";

let filtered_records = [];
let visible_records = [];
let matching_system_values = ref(new Array<string>());
let matching_environment_values = ref(new Array<string>());
let matching_software_stack_values = ref(new Array<string>());
let have_production_software_stack = ref(true);
// Parameters actually occurring in the filtered records, including their values
let occurring_parameter_values = new Map<string,any>();

let overall_time_extent = [new Date(), new Date()];
let overall_x_categories = [];
let overall_value_extent = [0,0];

// Unzoomed
let full_x_domain : Array<any> = [...overall_time_extent];
let full_y_domain = [...overall_value_extent];

// Current plot domain (might be zoomed)
let x_domain : Array<any> = [...full_x_domain];
let y_domain = [...full_y_domain];

// For plotting
let x_range = [VIEW_MARGIN_LEFT, VIEW_WIDTH - VIEW_MARGIN_RIGHT];       // [left, right]
let y_range = [VIEW_HEIGHT - VIEW_MARGIN_BOTTOM, VIEW_MARGIN_TOP];      // [bottom, top]

// Helper functions to access the correct attribute during plotting
let x_func = null;
let color_func = null;
let shape_func = null;

// X and Y scales
let x_type : any = d3.scaleTime;
let y_type : any = d3.scaleLinear;
let x_scale = x_type([0,1], x_range);
let y_scale = y_type([0,1], y_range);

let brush_x_scale = x_type([0,1], x_range);
let brush_y_scale = y_type([0,1], y_range);
// Range subset (i.e. pixels)
let brush_x_selection = [0, 1];     // Left, right
let brush_y_selection = [0, 1];     // Top, bottom
// Domain subset (i.e. values)!
let saved_brush_x_domain_selection = [0, 1];
let saved_brush_y_domain_selection = [0, 1];

let view_container = null;
let view_canvas = null;
let view_context = null;

let tooltip_div = null;

let debug_last_mouse_offset = [0, 0];
let mouse_mode = '';
let mousedown_offset = [0, 0];
let mousedown_saved_brush_x_selection, mousedown_saved_brush_y_selection;

let marker_quadtree = d3.quadtree();

const BRUSH_BAR_THICKNESS = 20;
let BRUSH_X_LEFT = VIEW_MARGIN_LEFT;
let BRUSH_X_TOP = VIEW_HEIGHT-20-BRUSH_BAR_THICKNESS;
const BRUSH_Y_LEFT = 20;
let BRUSH_Y_TOP = VIEW_MARGIN_TOP;

const CONTINUOUS_COLORMAP_THRESHOLD = 10;
let color_categories = [];
let continuous_colormap = false;
let shape_categories = [];
let use_rotated_x_labels = false;
const X_LABEL_ROTATION = 30;

let line_groups = [];
let color_map = {};
// [group_value, stats_center_x, min_y, q1_y, median_y, q3_y, max_y] per group
let beeswarm_group_statistics = [];

// Side of highlight square
const HIGHLIGHT_SIZE = 15;
let highlighted_record = null;
const selected_record : Ref<Record | null> = ref(null);

// Canvas and context
let plot_canvas = null;
let plot_context = null;
let plot_message = "";

let log_messages = [];
let options_set_by_url = new Set();
let filters_set_by_url = new Set();

let x_tick_format = d => d3.timeFormat('%d/%m/%y')(d as Date);
let x_tick_values = [];

const y_tick_format = d3.format(",~r");

function protected_y_scale(v)
{
    if (y_logscale.value && v == 0)
        return y_scale(LOGSCALE_ZERO);

    return y_scale(v);
}

async function study_changed_manually()
{
    filters_set_by_url.clear();
    options_set_by_url.clear();

    if (study.value == '' || studies.value.some(item => item.name == study.value))
    {
        if (study.value != '')
        {
            // We assume a study is not continuously updated, but generates results
            // in a specific time period (and a limited number of records).
            // Clear the date range query, as it's not very likely that for the currently
            // selected period there are results for the study selected (which leads
            // to no results, which is confusing)
            set_last_period(0);
        }
        else
        {
            // Don't want to query all data when no study is selected, so use default last N period
            set_last_period(30);
        }

        group.value = '';
        test.value = '';
        selected_record.value = null;
        y_percentage_mode.value = false;
        allow_record_fetch.value = true;

        await store.dispatch(`reframe/get_groups`, {'study':study.value});
    }
    else
        log_warning(`Study "${study.value}" not found`);
}

async function group_changed()
{
    if (groups.value.some(item => item.key == group.value))
    {
        test.value = '';
        selected_record.value = null;
        y_percentage_mode.value = false;

        await store.dispatch(`reframe/get_tests`, {'study':study.value, 'group':group.value});

        return true;
    }
    else
    {
        log_warning(`Group "${group.value}" not found in study "${study.value}"`);
        return false;
    }
}

async function group_changed_manually()
{
    filters_set_by_url.clear();
    options_set_by_url.clear();
    await group_changed();
}


function start_date_cleared()
{
    start_date.value = '';
    allow_record_fetch.value = true;
    last_period.value = 0;
}

function end_date_cleared()
{
    end_date.value = '';
    allow_record_fetch.value = true;
    last_period.value = 0;
}

function set_last_period(days)
{
    if (days > 0)
    {
        let start = dayjs().subtract(days-1, 'day');
        start_date.value = start.format('DD-MM-YYYY');
        end_date.value = '';
        last_period.value = days;
    }
    else
    {
        start_date.value = end_date.value = '';
        last_period.value = 0;
    }

    allow_record_fetch.value = true;
}

function
date_reverse(s)
{
    // dd-MM-yyyy <-> yyyy-MM-dd
    const pp = s.split('-');
    return pp.reverse().join('-');
}

async function test_changed()
{
    console.log('test_changed', tests.value.some(item => item.key == test.value))
    if (test.value != '' && !(tests.value.some(item => item.key == test.value)))
    {
        log_warning(`Test "${test.value}" not found in group "${group.value}"`);
        return false;
    }

    selected_record.value = null;
    y_percentage_mode.value = false;

    reset_x_zoom();
    reset_y_zoom();

    // Convert start/end date in local YYYY-MM-DD into a UTC datetime value
    let min_timestamp = '';
    let max_timestamp = '';

    if (start_date.value != null && start_date.value != '')
    {
        // dayjs() expects ISO 8601 format, e.g. 2018-04-04T16:00:00.000[Z]
        const d = date_reverse(start_date.value)+'T00:00:00.000';
        let sd_local = dayjs(d);
        console.log(`parsing "${d}" -> ${sd_local} (local)`);
        let sd_utc = sd_local.utc();
        min_timestamp = sd_utc.format();
    }

    if (end_date.value != null && end_date.value != '')
    {
        const d = date_reverse(end_date.value)+'T23:59:59.999';
        let ed_local = dayjs(d);
        console.log(`parsing "${d}" -> ${ed_local} (local)`);
        let ed_utc = ed_local.utc();
        max_timestamp = ed_utc.format();
    }

    // Get records for the chosen selection
    let selection = {
        'group': group.value, 'test': test.value, 'study': study.value,
        'min_timestamp': min_timestamp, 'max_timestamp': max_timestamp
    };

    console.log('Fetching test selection', selection);

    allow_record_fetch.value = false;

    await store.dispatch(`reframe/get_parameters`, selection);
    await store.dispatch(`reframe/get_software_stacks`, selection);
    await store.dispatch(`reframe/get_record_aggregation`, selection);

    console.log(new Date(), `Fetched ${fetched_records.value.length} records`);

    process_fetched_records();

    return true;
}

async function test_changed_manually()
{
    log_clear();
    filters_set_by_url.clear();
    options_set_by_url.clear();
    await test_changed();
}

function clear_selection()
{
    selected_record.value = null;
    y_percentage_mode.value = false;
    update_plot();
}

function toggle_ignore_parameter(pname)
{
    if (ignored_grouping_parameters.value.has(pname))
        ignored_grouping_parameters.value.delete(pname);
    else
        ignored_grouping_parameters.value.add(pname);

    console.log('ignored_grouping_parameters now', ignored_grouping_parameters);

    update_line_groups();
    update_plot();
}

function get_record_statistics(records)
{
    let success = 0, failed = 0, skipped = 0, aborted = 0, other = 0;

    records.forEach((r) => {
        const res = r.result;

        if (res == "success")
            success += 1;
        else if (res == "failed" || res == "failure")
            failed++;
        else if (res == "skipped" || res == "skip")
            skipped++;
        else if (res == "aborted" || res == "abort")
            aborted++;
        else
        {
            // XXX log
            other++;
        }
    });

    return new Map<string, number>([
        ["count", records.length],
        ["success", success],
        ["failed", failed],
        ["skipped", skipped],
        ["aborted", aborted],
        ["other", other]
    ]);
}


function process_fetched_records()
{
    // Below, we try to keep currently set filters and other option in place, if
    // they match newly retrieved data.

    console.log(new Date(), 'process_fetched_records()');
    console.log('fetched_records_date_range', fetched_records_date_range.value[0], fetched_records_date_range.value[1]);

    fetched_record_stats.value = get_record_statistics(fetched_records.value);
    console.log('fetched_record_stats', fetched_record_stats.value);

    // Propagate performance variables and test parameters onto their records,
    // with pv_ respectively tp_ prefix. This makes it easier to use those values
    // for plotting, not having to search the array of sub-records they're in.

    let occurring_performance_variables = new Set<string>();
    let occurring_test_parameters = new Set<string>();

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

    // Flag missing performance variables and test parameters on records without them.
    // Note that this adds values on the records, so after we're done below we have
    // a difference with respect to what is retrieved through the API.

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
    let x_var_valid = true;

    if (x_variable.value != '' && !["timestamp", "system", "environment", "software_stack"].includes(x_variable.value))
    {
        // Current X variable was set to a parameter. Check if it that one is present in the
        // newly loaded dataset
        x_var_valid = (unfiltered_parameters.value.find((e) => e.key == x_variable.value)) != null;
    }

    if (!x_var_valid)
    {
        if (x_variable.value != '' && options_set_by_url.has('x'))
            log_warning(`X variable set to "${x_variable.value}", which is not a valid value, resetting to default (URL)`);

        // Default
        x_variable.value = "timestamp";
    }

    // Y variable
    console.log('fetched_variables', fetched_variables.value)

    // Try to keep Y variable the same
    console.log('y_variable', y_variable.value);

    let y_var_valid = y_variable.value != '' && fetched_variables.value.includes(y_variable.value);

    if (!y_var_valid)
    {
        if (y_variable.value != '' && options_set_by_url.has('y'))
            log_warning(`Y variable set to "${y_variable.value}", which is not a valid value, resetting to default (URL)`);

        // Default Y value. If available, pick first variable that's not a time_... one.
        // If no such variable is available, pick time_run. Otherwise, pick first.
        if (fetched_variables.value.includes("time_run"))
            y_variable.value = "time_run";
        else
            y_variable.value = fetched_variables.value[0];

        fetched_variables.value.every(v => {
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
    // Keep current values set if they are still present on the newly fetched records 
    //

    if (system.value.length > 0)
    {
        let new_system_filter = [];

        for (const value of system.value)
        {
            if (!fetched_systems.value.includes(value))
            {
                // XXX needs to check list of values set for system in URL
                if (filters_set_by_url.has('system'))
                    log_warning(`No records have value "${value}" for parameter "system", ignoring`);
            }
            else
                new_system_filter.push(value);
        }

        if (new_system_filter.length == 0 && fetched_systems.value.length == 1)
            new_system_filter = [ fetched_systems.value[0] ];

        system.value = new_system_filter;
    }
    // else: leave as []

    if (environment.value.length > 0)
    {
        let new_environment_filter = [];

        for (const value of environment.value)
        {
            if (!fetched_environments.value.includes(value))
            {
                // XXX URL handling currenly broken?
                if (filters_set_by_url.has('environment'))
                    log_warning(`No records have value "${value}" for parameter "environment", resetting to default (URL)`);
            }
            else
                new_environment_filter.push(value);
        }

        if (new_environment_filter.length == 0 && fetched_environments.value.length == 1)
            new_environment_filter = [ fetched_environments.value[0] ];

        environment.value = new_environment_filter;
    }
    // else: leave as []

    have_production_software_stack.value = fetched_records.value.some(r => { return r.is_production_software_stack; });

    //log_info(`software_stack ${software_stack.value}`);
    log_info(have_production_software_stack.value ? "Production software stack set on (some) records" : "Production software stack not set on any records");

    if (software_stack.value.length > 0)
    {
        let new_software_stacks_filter = new Array<string>();

        for (const value of software_stack.value)
        {
            if (value == 'production')
            {
                if (have_production_software_stack.value)
                {
                    if (!have_url_parameters())
                        new_software_stacks_filter.push('production');
                }
                else if (filters_set_by_url.has('software_stack'))
                    log_warning(`No records have value "production" for parameter "software_stack"", ignoring value (URL)`);
            }
            else
            {
                if (fetched_software_stacks.value.includes(value) || fetched_software_stacks.value.includes(String(value)))
                    new_software_stacks_filter.push(String(value));
                else if (filters_set_by_url.has('software_stack'))
                    log_warning(`No records have value "${value}" for parameter "software_stack", resetting to default (URL)`);
            }
        }

        if (new_software_stacks_filter.length == 0)
        {
            if (fetched_software_stacks.value.length == 1)
                new_software_stacks_filter = [ fetched_software_stacks.value[0] ];
            else if (study.value == 'default' && have_production_software_stack.value)
                new_software_stacks_filter = [ 'production' ];
            else
                new_software_stacks_filter = [];
        }

        software_stack.value = new_software_stacks_filter;
    }
    else if (have_production_software_stack.value && !have_url_parameters())
    {
        software_stack.value = [ 'production' ];
    }
    // else: leave as []

    // Set up test parameter filters.
    // A value of [] means any value            

    console.log('selected_parameter_filters (before removing non-present parameters)', selected_parameter_filters.value);

    // Remove filters for parameter that are currently set, but that
    // don't match the newly loaded data

    let filters_to_delete = new Set<string>(selected_parameter_filters.value.keys());
    unfiltered_parameters.value.forEach(parameter => {
        filters_to_delete.delete(parameter.key);
    });

    filters_to_delete.forEach(pname => {

        if (filters_set_by_url.has(pname))
            log_warning(`Removing filter set on parameter "${pname}", as parameter isn't present (set from URL)`);
        else
            console.log(`removing currently set filter on "${pname}", as parameter isn't present (set earlier)`);

        selected_parameter_filters.value.delete(pname);
    });

    console.log('unfiltered_parameters', unfiltered_parameters.value);
    console.log('selected_parameter_filters (after removing non-present parameters)', selected_parameter_filters.value);

    // Check currently selected parameter filters against the actually
    // available (unfiltered) parameters and their values

    unfiltered_parameters.value.forEach(parameter => {

        let valid_values = [];

        if (selected_parameter_filters.value.has(parameter.key))
        {
            const current_values = selected_parameter_filters.value.get(parameter.key);

            console.log(`Current value(s) for parameter "${parameter.key}": ${current_values}`);

            for (var value of current_values)
            {
                if (parameter.values.includes(value))
                    valid_values.push(value);
                else if (parameter.type == "int" && parameter.values.includes(Number(value)))
                    valid_values.push(Number(value));
                else
                    console.log(`Value ${value} (${typeof(value)}) not included in ${parameter.values}, removing`);
            }
        }

        if (valid_values.length > 0)
        {
            console.log(`Valid values set for parameter ${parameter.key}: ${valid_values}`);
            selected_parameter_filters.value.set(parameter.key, valid_values);
        }
        else
        {
            // Don't impose any filtering
            console.log("No valid values left, removing filter");
            selected_parameter_filters.value.set(parameter.key, []);
        }
    });

    // Try to keep ignored parameters for line grouping
    if (ignored_grouping_parameters.value.size > 0)
    {
        let keep_ignored = new Set<string>();
        for (let pname of ignored_grouping_parameters.value.values())
        {
            if (unfiltered_parameters.value.some(e => e.key == pname))
                keep_ignored.add(pname);
            else
                log_info(`Parameter "${pname}" not present, removing from ignored line grouping`);
        }
        ignored_grouping_parameters.value = keep_ignored;
    }

    filter_data();

    resize_plot();

    // XXX user might want to keep zoom
    reset_x_zoom();
    reset_y_zoom();

    // Update the plot
    update_plot();
}

// attribute = system, environment, software_stack, or tp_....
function sorted_unique_attribute(records, attribute)
{
    let sset : Set<string> = new Set();
    let iset : Set<number> = new Set();
    let have_missing = false;

    let is_int = false;
    if (attribute.startsWith("tp_"))
        is_int = is_int_parameter(attribute.substring(3));

    records.forEach((r) => {
        if (attribute in r)
        {
            const value = toRaw(r[attribute]);
            if (value != MISSING)
            {
                // Not great, not terrible...
                if (is_int)
                    iset.add(value);
                else
                    sset.add(value);
            }
            else
                have_missing = true;
        }
        else
            console.warn(`Attribute ${attribute} not defined on record ${r}, shouldn't happen!`);
    });

    let res;

    if (is_int)
        res = [...iset].sort((a,b) => (a as number) - (b as number));
    else
        res = [...sset].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));

    // Put missing at the end
    if (have_missing)
        res.push(MISSING);

    console.log('sorted_unique_attribute(..., ', attribute, ') -> ', res);
    return res;
}

function update_color_and_shape_categories()
{
    console.log(`color_variable "${color_variable.value}"`);

    if (color_variable.value == "system")
    {
        // Order categories by the fixed system type order
        color_categories = sorted_unique_attribute(visible_records, "system");
        //color_categories.sort((a,b) => SYSTEM_TYPE_ORDER.indexOf(a) - SYSTEM_TYPE_ORDER.indexOf(b));
        color_func = r => r.system;
    }
    else if (color_variable.value == "environment")
    {
        color_categories = sorted_unique_attribute(visible_records, "environment");
        //color_categories.sort((a,b) => ENVIRONMENT_TYPE_ORDER.indexOf(a) - ENVIRONMENT_TYPE_ORDER.indexOf(b));
        color_func = r => r.environment;
    }
    else if (color_variable.value == "software_stack")
    {
        color_categories = sorted_unique_attribute(visible_records, "software_stack");
        //color_categories.sort((a,b) => SOFTWARE_STACK_ORDER.indexOf(a) - SOFTWARE_STACK_ORDER.indexOf(b));
        color_func = r => r.software_stack;
    }
    else if (color_variable.value != '')
    {
        // Order by value
        color_categories = sorted_unique_attribute(visible_records, "tp_"+color_variable.value);
        if (is_int_parameter(color_variable.value))
            color_categories.sort((a,b) => a-b);
        else if (color_variable.value == "scale")
            color_categories = sort_eessi_scale_values(color_categories);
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
        shape_categories = sorted_unique_attribute(visible_records, shape_variable.value);
        shape_func = r => r.system;
    }
    else if (shape_variable.value == "environment")
    {
        shape_categories = sorted_unique_attribute(visible_records, shape_variable.value);
        shape_func = r => r.environment;
    }
    else if (shape_variable.value == "software_stack")
    {
        shape_categories = sorted_unique_attribute(visible_records, shape_variable.value);
        shape_func = r => r.software_stack;
    }
    else if (shape_variable.value != '')
    {
        // Order by value
        shape_categories = sorted_unique_attribute(visible_records, "tp_"+shape_variable.value);
        if (is_int_parameter(shape_variable.value))
            shape_categories.sort((a,b) => a-b);
        else if (shape_variable.value == "scale")
            shape_categories = sort_eessi_scale_values(shape_categories);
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
        log_warning(`More shape categories (${shape_categories.length}) than symbols (${SYMBOL_ORDER.length})! Will use shapes more than once.`);

    // Color and shape mapping
    // We use a fixed color scheme for system and environment, for meaningful and consistent interpretation
    // (e.g. Snellius GPU nodes are always shown in green)
    // XXX Need to handle MISSING here in all cases?

    // A combination of d3.schemePaired and d3.schemeObservable10, with some tweaks (e.g. less bright yellow, which is hard to see)
    const COLOR_SCHEME = [
        '#a6cee3',
        '#1f78b4',
        '#b2df8a',
        '#33a02c',
        '#fb9a99',
        '#e31a1c',
        '#fdbf6f',
        '#ff7f00',
        '#cab2d6',
        '#6a3d9a',
        '#e6e645',
        '#b15928',
        '#4269d0',
        '#efb118',
        '#ff725c',
        '#6cc5b0',
        '#3ca951',
        '#ff8ab7',
        '#a463f2',
        '#97bbf5',
        '#9c6b4e',
        '#9498a0',
    ];

    color_map = {};
    continuous_colormap = false;
    let next_missing_color_index = 0;
    if (color_variable.value == "system")
    {
        color_categories.map(function(e) {

            if (e in SYSTEM_TYPE_COLORS)
            {
                color_map[e] = SYSTEM_TYPE_COLORS[e];
            }
            else
            {
                //console.warn(`Unknown node type "${e}" in determining color map!`);
                color_map[e] = COLOR_SCHEME[next_missing_color_index % COLOR_SCHEME.length];
                next_missing_color_index++;
            }

        });
    }
    else if (color_variable.value == "environment")
    {
        color_categories.map(function(e) {

            if (e in ENVIRONMENT_TYPE_COLORS)
            {
                color_map[e] = ENVIRONMENT_TYPE_COLORS[e];
            }
            else
            {
                //console.warn(`Unknown environment type "${e}" in determining color map!`);
                color_map[e] = COLOR_SCHEME[next_missing_color_index % COLOR_SCHEME.length];
                next_missing_color_index++
            }

        });
    }
    else if (color_variable.value == "software_stack")
    {
        color_categories.map(function(e) {
            color_map[e] = COLOR_SCHEME[next_missing_color_index % COLOR_SCHEME.length];
            next_missing_color_index++;
        });
    }
    else
    {
        if (color_categories.length > CONTINUOUS_COLORMAP_THRESHOLD)
        {
            const N = color_categories.length;
            log_warning(`More than ${CONTINUOUS_COLORMAP_THRESHOLD} color categories (${N}) for value ${color_variable.value}, switching to rainbow color map`);

            continuous_colormap = true;
            color_categories.map(function(e,i) {
                color_map[e] = toRaw(e) == MISSING ? MISSING_COLOR : d3.color(d3.interpolateRainbow(i/N)).formatHex();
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
    symbol_generator_map = {};
    shape_categories.map(function(e,i) {
        console.log(`symbol_generator_map[${e}] = SYMBOL_ORDER[${i % SYMBOL_ORDER.length}] (${SYMBOL_ORDER.length})`);
        symbol_generator_map[e] = SYMBOL_ORDER[i % SYMBOL_ORDER.length];
    });

    console.log('symbol_generator_map', symbol_generator_map);

    //
    // Base right margin on max length of legend entries (and captions)
    //

    // Could hard-code the value, but this is clearer
    let longest_parameter_value = longest_string(["System", "Environment", "Software Stack"])

    if (color_variable.value.length > longest_parameter_value.length)
        longest_parameter_value = color_variable.value;

    if (shape_variable.value.length > longest_parameter_value.length)
        longest_parameter_value = shape_variable.value;

    let s = longest_string(color_categories);
    if (s.length > longest_parameter_value.length)
        longest_parameter_value = s;

    s = longest_string(shape_categories);
    if (s.length > longest_parameter_value.length)
        longest_parameter_value = s;

    plot_context.font = LEGEND_ENTRY_FONT;

    VIEW_MARGIN_RIGHT = LEGEND_MARGIN_LEFT + LEGEND_COLOR_BLOCK_WIDTH + LEGEND_BLOCK_TEXT_SEPARATION
                            + plot_context.measureText(longest_parameter_value).width + 15;
}

function is_int_parameter(pname)
{
    let is_int = false;
    let found = false;

    // XXX this loop could be a lot simpler if bloody typescript didn't screw up the
    // type detection on a simple for (var pspec in unfiltered_parameters.value) loop
    unfiltered_parameters.value.forEach(pspec => {
        if (pspec.key == pname)
        {
            console.log(`param ${pname} is int`);
            is_int = pspec.type == 'int';
            found = true;
        }
    });

    if (!found)
        console.warn(`is_int_parameter(): Could not find parameter "${pname}"`);

    return is_int;
}

// Filter data, based on user selection (X selection, Y selection, filters, etc)
function filter_data()
{
    let t0 = Date.now();

    console.log(new Date(), 'filter_data()');
    processing_data.value = true;

    console.log('x_var', x_variable.value);

    // Keep only records matching the selected Y value
    console.log('current fetched data', fetched_records.value)
    console.log(`filtering ${fetched_records.value.length} records on variable "${y_variable.value}"`)

    let matching_records = [];
    let matching_record_count = 0;

    fetched_records.value.forEach((r) => {
        const res = r.result;
        if (res == "success")
        {
            r.performance_variables.forEach((pv) => {
                if (pv.name == y_variable.value)
                {
                    // Propagate Y value on to record, for use during plotting
                    // XXX We don't check for a NaN value, as that can't be encoded in JSON (even though it is
                    // a legal javascript value), so can't be present in the records served through the API
                    if (pv.value == "<unknown>")
                    {
                        console.log("Warning: have record with '<unknown>' result!", r)
                        r.display = DisplayStyle.Unknown;
                    }
                    else if (pv.value == null)
                        r.display = DisplayStyle.Null;
                    else if (pv.value == MISSING)
                        r.display = DisplayStyle.Missing;
                    else
                        r.display = DisplayStyle.Success;
                    r.current_value = pv.value;
                    r.current_unit = pv.unit;
                    matching_records.push(r);
                    matching_record_count++;
                }
            })
        }
        // Records below are technically not matching the chosen Y variable, but we want to know about 
        // non-successful tests.
        // Mark value as failed/skipped/aborted, will update later to nearest value from successful run
        else if (res == "failed" || res == "failure")
        {
            r.display = DisplayStyle.Failed;
            r.current_value = "<failed>";
            r.current_unit = "unitless";
            matching_records.push(toRaw(r));
        }
        else if (res == "skipped" || res == "skip")
        {
            r.display = DisplayStyle.Skipped;
            r.current_value = "<skipped>";
            r.current_unit = "unitless";
            matching_records.push(toRaw(r));
        }
        else if (res == "aborted" || res == "abort")
        {
            r.display = DisplayStyle.Aborted;
            r.current_value = "<aborted>";
            r.current_unit = "unitless";
            matching_records.push(toRaw(r));
        }
        else
        {
            let s = ` ID ${r.id}`;
            if (r.hash)
                s = `${s} (hash ${r.hash})`;

            log_warning(`Unexpected test result value "${res}" on record ${s}`);
            r.display = DisplayStyle.Unknown;
            r.current_value = "<unknow>";
            r.current_unit = "unitless";
            matching_records.push(toRaw(r));
        }
    });

    num_matching_records.value = matching_record_count;

    let temp_sys = new Set<string>();
    let temp_env = new Set<string>();
    let temp_ss = new Set<string>();

    matching_records.forEach(record =>
    {
        temp_sys.add(record.system);
        temp_env.add(record.environment);
        temp_ss.add(record.software_stack);
        if (record.is_production_software_stack)
            temp_ss.add("production");
    });

    // These lists of values are set based on the test selection only (i.e. all tests),
    // the filter settings have no influence.
    matching_system_values.value = Array.from(temp_sys).toSorted();
    matching_environment_values.value = Array.from(temp_env).toSorted();
    matching_software_stack_values.value = Array.from(temp_ss).toSorted();

    console.log('matching records', matching_records);

    // Filter on parameter values chosen, if any
    let parameter_value_filters = [];

    if (system.value.length > 0)
    {
        console.log(`filtering on system one of ${system.value}`);
        parameter_value_filters.push(r => toRaw(system.value).includes(r.system));
    }

    if (environment.value.length > 0)
    {
        console.log(`filtering on environment one of "${environment.value}"`);
        parameter_value_filters.push(r => toRaw(environment.value).includes(r.environment));
    }

    if (software_stack.value.length > 0)
    {
        console.log(`filtering on software_stack one of "${software_stack.value}" (typeof [0] ${typeof(software_stack.value[0])})`);

        let f = r => false;
        if (software_stack.value.includes("production")) {
            f = r => r.is_production_software_stack;
        }

        parameter_value_filters.push(r => toRaw(software_stack.value).includes(r.software_stack) || f(r));
    }

    console.log('selected_parameter_filters', selected_parameter_filters.value);

    selected_parameter_filters.value.forEach((param_values, param_name) =>
    {
        if (param_values.length > 0)
        {
            //console.log(`selected test parameter value(s) for ${param_name}: ${param_values}`);
            console.log(`filtering on test parameter '${toRaw(param_name)}' matching ${toRaw(param_values)} (type of [0] ${typeof(toRaw(param_values[0]))})`);

            parameter_value_filters.push(r => {
                let value = r["tp_"+toRaw(param_name)];

                const pspec = unfiltered_parameters.value.find(p => p.key == param_name);
                //console.log(`DOH pspec.type ${pspec.type}: ${param_values} (${typeof(param_values[0])})`)

                if (pspec.type == "int" && value != MISSING)
                    return toRaw(param_values).includes(Number(value));
                else
                    return toRaw(param_values).includes(String(value));
            });
        }
    });

    if (parameter_value_filters.length > 0)
    {
        console.log('filtering on chosen parameter values');

        function all_true(r) {
            return !parameter_value_filters.some(f => !f(r));
        }

        filtered_records = matching_records.filter(r => all_true(r));
        console.log(`${filtered_records.length} records left`);
    }
    else
    {
        // No further filtering down to a subset
        filtered_records = matching_records;
    }

    console.log('filtered_records', structuredClone(filtered_records));

    // At this point we have a subset of records left, due to the selected filters having
    // been applied above, and records with null/NaN values left out

    filtered_record_stats.value = get_record_statistics(filtered_records);

    num_filtered_records.value = filtered_records.length;

    // Determine value unit by looking at the first and/or last filtered records (assumes unit is consistent over all records)
    if (filtered_records.length >= 2)
    {
        let unit = filtered_records[0].current_unit;
        if (unit == "unitless")
            unit = filtered_records[filtered_records.length-1].current_unit;
        y_unit.value = unit;
    }
    else
        y_unit.value = '(none)';

    // Gather which parameters are present in the filtered records and have a non-null value
    let temp_tp = new Map<string, any>();
    filtered_records.forEach(record =>
    {
        record.test_parameters.forEach(tp => {
            if (tp.value != null) {
                if (temp_tp.has(tp.name))
                    temp_tp.get(tp.name).add(tp.value);
                else
                    temp_tp.set(tp.name, new Set([tp.value]));
            } else
                console.log(`Record ${record.id} parameter ${tp.name} has value null, ignoring parameter value`);
        })
    });

    occurring_parameter_values.clear();
    temp_tp.forEach((pvalues,pname) => {
        occurring_parameter_values.set(pname, Array.from(pvalues).toSorted());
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

    // Determine visible records

    visible_records = filtered_records;
    if (!x_is_timestamp())
    {
        // The Beeswarm plot only shows successful tests (as we have no good way to
        // show non-successful ones). So need to filter out the non-successful
        // results as the legend entries might contain values not present in the plot otherwise
        visible_records = filtered_records.filter(r => r.result == "success");
    }

    // Extents

    overall_time_extent = d3.extent(filtered_records.map(r => r.timestamp));
    console.log('overall time extent', overall_time_extent);

    if (overall_time_extent[0] == overall_time_extent[1] && overall_time_extent[0] !== undefined)
    {
        console.log('overall time extent delta is zero, adding a tiny bit of range (10s before and after)');

        // Add a bit of extent, as the plot X range in pixels needs a bit of domain to work
        const m = overall_time_extent[0];
        overall_time_extent[0] = new Date(m.getTime() - 10000);
        overall_time_extent[1] = new Date(m.getTime() + 10000);
        console.log('overall time extent now', overall_time_extent);
    }

    console.log(`X variable is ${x_variable.value}`)
    if (x_variable.value != "timestamp")
    {
        if (x_variable.value == "system")
        {
            // Order categories by the fixed system type order
            overall_x_categories = sorted_unique_attribute(visible_records, "system");
            x_func = r => r.system;
        }
        else if (x_variable.value == "environment")
        {
            // Order categories by the fixed environment type order
            overall_x_categories = sorted_unique_attribute(visible_records, "environment");
            x_func = r => r.environment;
        }
        else if (x_variable.value == "software_stack")
        {
            // Order categories by the fixed software stack order
            overall_x_categories = sorted_unique_attribute(visible_records, "software_stack");
            x_func = r => r.software_stack;
        }
        else
        {
            // Order by value
            overall_x_categories = sorted_unique_attribute(visible_records, "tp_"+x_variable.value);

            // Why oh why, javascript, do you sort alphabetically by default...
            if (is_int_parameter(x_variable.value))
                overall_x_categories.sort((a,b) => a-b);
            else if (x_variable.value == 'scale')
            {
                // Improve EESSI "scale" parameter value order
                overall_x_categories = sort_eessi_scale_values(overall_x_categories);
            }

            console.log(`overall_x_categories ${overall_x_categories}`);

            x_func = r => r["tp_"+x_variable.value];
        }

        console.log('overall_x_categories', overall_x_categories);
    } else
        x_func = r => r.timestamp;

    // Gather data in lines/groups

    if (x_is_timestamp())
    {
        // Line plot
        update_line_groups();
    }
    else
    {
        // Beeswarm plot (uses X extent)
        update_beeswarm_groups();
    }

    // Determine value (Y) extent

    /*visible_records.forEach(r => {
        if ((typeof r.current_value === 'string' || r.current_value instanceof String) && r.current_value != "<missing>")
        {
            console.log('STRING', r);
        }
    });*/

    overall_value_extent = d3.extent(visible_records.map(r => {
        return r.current_value == MISSING ? 0 : r.current_value;
    }));
    console.log('overall value extent', overall_value_extent);

    if (overall_value_extent[0] == overall_value_extent[1])
    {
        if (overall_value_extent[0] !== undefined)
        {
            console.log('overall value extent delta is zero, adding a tiny bit of range above and below');

            // Add a bit of extent, as the plot Y range in pixels needs a bit of domain to work
            let c = overall_value_extent[0];
            if (c < 1e-3)
            {
                overall_value_extent[0] = c-0.01;
                overall_value_extent[1] = c+0.01;
            }
            else
            {
                overall_value_extent[0] = 0.99*c;
                overall_value_extent[1] = 1.01*c;
            }
        }
        else
        {
            console.log('overall value extent is [undefined, undefined] (all tests failed?), setting to zero plus/minus a bit')
            overall_value_extent[0] = -0.01;
            overall_value_extent[1] = 0.01;
        }

        console.log('overall value extent now', overall_value_extent);
    }

    // Determine color and shape categories
    update_color_and_shape_categories();

    // Update axes

    let restore_x_brush = false;
    if (brush_x_selection[0] > BRUSH_X_LEFT || brush_x_selection[1] < BRUSH_X_LEFT+GRAPH_WIDTH)
    {
        // Currently have a brush range selected
        save_brush_x_selection();
        restore_x_brush = true;
    }

    if (x_is_timestamp())
    {
        full_x_domain = [...overall_time_extent];
        x_domain = [...overall_time_extent];

        console.log('x (time): domain ', x_domain, 'range ', x_range);

        x_type = d3.scaleTime;
        x_scale = x_type(x_domain, x_range);//.nice();
    }
    else
    {
        // Beeswarm plot, 1 unit wide per category, with category axes at 0, 1, 2, etc
        full_x_domain = [-0.5, overall_x_categories.length-0.5];
        x_domain = [-0.5, overall_x_categories.length-0.5];

        console.log('x (category): domain ', x_domain, 'range ', x_range);

        x_type = d3.scaleLinear
        x_scale = x_type(x_domain, x_range);

        x_tick_values = [];
        for (let i = 0; i < overall_x_categories.length; i++)
            x_tick_values.push(i);
        x_tick_format = i => overall_x_categories[i];
    }

    // Needs to be a separate instance for the brush, as we update the plot x_scale/y_scale in response to brushing,
    // while the brush should always use the full domain/range
    brush_x_scale = x_type(x_domain, x_range);//.nice();

    if (restore_x_brush)
    {
        x_domain = [
            Math.max(saved_brush_x_domain_selection[0], full_x_domain[0]),
            Math.min(full_x_domain[1], saved_brush_x_domain_selection[1])
        ];
        x_scale = x_type(x_domain, x_range);
        update_x_ticks(x_domain[0], x_domain[1]);
    }
    else
        update_x_ticks(full_x_domain[0], full_x_domain[1]);

    // XXX
    //brush_x_left_label.text(BRUSH_TIME_FORMAT(x_domain[0]));
    //brush_x_right_label.text(BRUSH_TIME_FORMAT(x_domain[1]));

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

    // XXX brush Y labels
    // brush_y_low_label.text(VALUE_FORMAT.format(brush_y_scale.domain()[0]));
    // brush_y_high_label.text(VALUE_FORMAT.format(brush_y_scale.domain()[1]));

    processing_data.value = false;

    let tdiff = Date.now() - t0;
    console.log(`filter_data() done in ${tdiff} ms`);
}

function setup_plot()
{
    console.log('setup_plot()');

    view_container = d3.select('#view-container');
    view_canvas = d3.select('#view-canvas').node();
    view_context = view_canvas.getContext('2d');

    plot_canvas = document.createElement('canvas');
    plot_context = plot_canvas.getContext('2d');

    // Tooltip for markers

    tooltip_div = view_container.append("div")
        .attr("class", "tooltip")
        .style("opacity", 0)
        .style("stroke", "none")
        .style("position", "fixed")
        .style("display", "block")
        ;

    tooltip_div.append("text")
        .attr("class", "tooltip-text")
        ;
}

// Save brush selection in value form. We store the current selection in pixels,
// so need *values* to restore correctly back to pixels if the graph resolution changes.

function save_brush_x_selection()
{
    saved_brush_x_domain_selection = brush_x_selection.map(brush_x_scale.invert);
}

function save_brush_y_selection()
{
    saved_brush_y_domain_selection = brush_y_selection.map(brush_y_scale.invert);
}

function restore_brush_x_selection()
{
    const s : Array<number> = saved_brush_x_domain_selection.map(brush_x_scale);
    brush_x_selection = [
        Math.max(s[0], BRUSH_X_LEFT),
        Math.min(s[1], BRUSH_X_LEFT+GRAPH_WIDTH)
    ]
}

function restore_brush_y_selection()
{
    const s : Array<number> = saved_brush_y_domain_selection.map(brush_y_scale);
    brush_y_selection = [
        Math.max(s[0], BRUSH_Y_TOP),
        Math.min(s[1], BRUSH_Y_TOP+GRAPH_HEIGHT)
    ];
}

function longest_string(arr)
{
    let max_length = 0;
    let longest_value = "";

    arr.forEach(value => {
        const s = String(value);
        const n = s.length;
        if (n > max_length)
        {
            longest_value = s;
            max_length = n;
        }
    });

    return longest_value;
}

function resize_plot()
{
    //const container_rect = view_container.node().getBoundingClientRect();
    //const container_width = container_rect.width;
    //const container_height = container_rect.height;
    const container_width = view_container.node().offsetWidth;
    const container_height = view_container.node().offsetHeight;

    const canvas_rect = view_canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio;

    console.log(`resize_plot() view_container ${container_width}x${container_height}`);
    console.log(`resize_plot() view_canvas.getBoundingClientRect() L${canvas_rect.left},T${canvas_rect.top} ${canvas_rect.width}x${canvas_rect.height}`);
    console.log(`resize_plot() window.devicePixelRatio=${dpr}`);

    save_brush_x_selection();
    save_brush_y_selection();

    VIEW_WIDTH = container_width - 10;
    VIEW_HEIGHT = container_height - 10;

    let tm = plot_context.measureText(x_variable.value);
    const x_var_height = tm.actualBoundingBoxAscent - tm.actualBoundingBoxDescent;
    //console.log('x_var_height', x_var_height)

    plot_context.font = TICK_LABEL_FONT;
    tm = plot_context.measureText("1234567890.");
    const x_tick_height = tm.actualBoundingBoxAscent - tm.actualBoundingBoxDescent;

    VIEW_MARGIN_BOTTOM = 100;

    // Heuristic for deciding when to switch to rotated X labels
    use_rotated_x_labels = false;
    if (x_variable.value != "timestamp")
    {
        overall_x_categories.forEach(name => {
            const w = plot_context.measureText(name == MISSING ? "(missing)" : name).width;

            if (w/2 > GRAPH_WIDTH/overall_x_categories.length/2)
                use_rotated_x_labels = true;
        });

        if (use_rotated_x_labels)
        {
            const widths = overall_x_categories.map((el) => {
                let tm = plot_context.measureText(el == MISSING ? "(missing)" : el);
                return tm.width;
            });
            const max_tick_width = Math.max(...widths);

            VIEW_MARGIN_BOTTOM = 10 + BRUSH_BAR_THICKNESS
                + 10 + Math.round(Math.sin(X_LABEL_ROTATION/180*Math.PI)*max_tick_width)+12 +
                + 10 + x_var_height + 10;

            //console.log('VIEW_MARGIN_BOTTOM (rotated X labels)', VIEW_MARGIN_BOTTOM);
        }
    }

    GRAPH_WIDTH = VIEW_WIDTH - VIEW_MARGIN_LEFT - VIEW_MARGIN_RIGHT;
    GRAPH_HEIGHT = VIEW_HEIGHT - VIEW_MARGIN_BOTTOM - VIEW_MARGIN_TOP;

    // Based on https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas#scaling_for_high_resolution_displays
    // Rendered size
    view_canvas.width = Math.floor(VIEW_WIDTH * dpr);
    view_canvas.height = Math.floor(VIEW_HEIGHT * dpr);
    // On-screen (visible) size
    view_canvas.style.width = `${VIEW_WIDTH}px`
    view_canvas.style.height = `${VIEW_HEIGHT}px`

    // Off-screen plot canvas
    plot_canvas.width = Math.floor(VIEW_WIDTH * dpr);
    plot_canvas.height = Math.floor(VIEW_HEIGHT * dpr);

    x_range = [VIEW_MARGIN_LEFT, VIEW_WIDTH - VIEW_MARGIN_RIGHT];       // [left, right]
    y_range = [VIEW_HEIGHT - VIEW_MARGIN_BOTTOM, VIEW_MARGIN_TOP];      // [bottom, top]

    x_scale.range(x_range);
    // XXX do we really need to store a separate brush scale?
    brush_x_scale.range(x_range);

    y_scale.range(y_range);
    // XXX do we really need to store a separate brush scale?
    brush_y_scale.range(y_range);

    BRUSH_X_LEFT = VIEW_MARGIN_LEFT;
    BRUSH_X_TOP = VIEW_HEIGHT-10-x_var_height-10-BRUSH_BAR_THICKNESS;
    //BRUSH_Y_LEFT = 20;
    BRUSH_Y_TOP = VIEW_MARGIN_TOP;

    // Brush selection after rescale
    restore_brush_x_selection();
    restore_brush_y_selection();

    update_marker_quadtree();
}

function x_is_timestamp()
{
    return x_variable.value == "timestamp";
}

function reset_x_zoom()
{
    console.log(new Date(), 'reset_x_zoom()');

    if (x_is_timestamp())
    {
        full_x_domain = [...overall_time_extent];
        x_domain = [...overall_time_extent];

        x_type = d3.scaleTime;
        x_scale = x_type(x_domain, x_range);//.nice();

        console.log('x (time): domain ', x_domain, 'range ', x_range);
    }
    else
    {
        // Beeswarm plot
        full_x_domain = [-0.5, overall_x_categories.length-0.5];
        x_domain = [-0.5, overall_x_categories.length-0.5];

        x_type = d3.scaleLinear
        x_scale = x_type(x_domain, x_range);

        // X tick values stay the same

        console.log('x (category): domain ', x_domain, 'range ', x_range);
    }

    update_x_ticks(full_x_domain[0], full_x_domain[1]);
    brush_x_selection = [BRUSH_X_LEFT, BRUSH_X_LEFT+GRAPH_WIDTH];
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

    brush_y_selection = [BRUSH_Y_TOP, BRUSH_Y_TOP+GRAPH_HEIGHT];
}

function update_x_ticks(v0, v1)
{
    if (!x_is_timestamp())
    {
        let step = 1;
        if (overall_x_categories.length > 25)
        {
            // Subsample, as there's no point to show more than 2 dozen
            // categorical labels on the X axis
            // XXX should really look at the visible domain to determine
            // which ticks to show, but that's a bit tricky with categorical domains
            step = Math.floor(overall_x_categories.length/25);
        }

        x_tick_values = [];
        for (let i = 0; i < overall_x_categories.length; i += step)
        {
            if (i >= v0 && i <= v1)
                x_tick_values.push(i);
        }
    }
    else
        update_x_ticks_time(v0, v1);
}

// Datetime range in UTC
function update_x_ticks_time(t0, t1)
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

    if (tdiff_days <= 2)
    {
        if (tdiff_days > 0 || t0 != t1)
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
            x_tick_values = ticks;
        }
        else
            x_tick_values = [t0];

        x_tick_format = d => d3.timeFormat('%d/%m/%y %H:%M')(d as Date);
    }
    else if (tdiff_days < 10)
    {
        x_tick_values = d3.timeDay.range(t0, t1);
        x_tick_format = d => d3.timeFormat('%d/%m/%y')(d as Date);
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
        x_tick_values = ticks;

        x_tick_format = d => d3.timeFormat('%d/%m/%y')(d as Date);
    }
}

function update_plot_x_range(t0, t1)
{
    console.log(`update_plot_x_range(${t0}, ${t1})`);

    x_domain = [t0, t1];
    x_scale.domain(x_domain);

    update_x_ticks(t0, t1);
    update_marker_quadtree();

    view_draw();
}

function update_y_value_range(y0, y1)
{
    console.log(`update_y_value_range(${y0}, ${y1})`);

    // Update scale
    y_domain = [y0, y1];
    y_scale.domain(y_domain);

    update_marker_quadtree();

    view_draw();
}

function update_line_groups()
{
    // Each set of points having a specific (system, environment, software stack, parameters...) combination will be connected with a line.

    // Group records by system, environment and software stack, plus any test parameters on the data points
    let keys = [r => r.system, r => r.environment];

    // If the *only* filter on software stack value is "production" then we can ignore the value of software_stack
    // for each data point. But what to do if the filter selects "production" *and* some other software_stack value (e.g. 2025)?
    // What is the grouping key to use then? Do it even make sense to use such a selection?
    if (software_stack.value.includes("production"))
        keys.push(r => r.is_production_software_stack);
    if (software_stack.value.length > 1 || software_stack.value[0] != 'production')
        keys.push(r => r.software_stack);

    let params = Array.from(occurring_parameter_values.keys());
    params.forEach(function(pname) {
        // Don't include parameters that are ignored for grouping
        if (ignored_grouping_parameters.value.has(pname))
            return;

        keys.push(function(r) {
            let tp = r.test_parameters.find(e => e.name == pname);
            if (tp === undefined)
                console.warn(`Parameter ${pname} not found on record ${r}!`);
            return tp.value;
        });
    });

    line_groups = [];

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
        let last_result = line_records[0].result == 'success' && line_records[0].current_value != null && line_records[0].current_value != MISSING;

        line_records.forEach(r => {
            let result = r.result == 'success' && r.current_value != null && r.current_value != MISSING;
            if (result != last_result)
            {
                // Start new segment
                segments.push(segment);
                last_result = result;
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

            if (segment[0].result == "success" && segment[0].current_value != null && segment[0].current_value != MISSING)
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
                value = prev_record.current_value;
                unit = prev_record.current_unit;
            }
            // First segment has failures, take next successful test value
            // index == 0 at this point
            else if (segments.length > 1)
            {
                const next_segment = segments[index+1];
                const next_record = next_segment[0];
                value = next_record.current_value;
                unit = next_record.current_unit;
            }

            // Update the values in the records used during plotting
            segment.forEach(r => {
                r.current_value = value;
                r.current_unit = unit;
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

    console.log(line_groups.length, 'line segments', line_groups);
}

function epanechnikov(bandwidth)
{
    return x => Math.abs(x /= bandwidth) <= 1 ? 0.75 * (1 - x*x) / bandwidth : 0;
}

function kde(kernel, anchors, data)
{
    return anchors.map(a => d3.mean(data.map(d => kernel(a - d))));
}

// Pseudo-random jitter
function vandercorput(n, base)
{
    // After wikipedia Python code
    let output = 0.0;
    let output_increment = 1.0 / base;
    while (n > 0)
    {
        // process the least significant digit of the sequence position n
        // to get the most significant digit of the output
        let least_significant_digit = n % base;
        output += least_significant_digit*output_increment;

        // remove the least significant digit of the sequence position
        n = Math.floor(n / base);

        // move the output_increment to the next digit
        output_increment /= base;
    }

    return output;
}

function update_beeswarm_groups()
{
    // Initialize marker target positions
    filtered_records.forEach(function(d) {
        // Each category is one drawn unit wide in X, with subsequent ticks/axes at X=0, 1, 2, etc.
        // Initial X value is on the category axes, will be altered left/right by layouting below
        d.x = overall_x_categories.indexOf(x_func(d));

        // Y value is always based on current_value, and will stay fixed
        d.y = +d.current_value;
    });

    // For each X category value we create a separate beeswarm plot (group)
    const num_groups = overall_x_categories.length;

    // Maximum full width of each group, to make sure markers of different
    // groups don't overlap after layout
    const max_group_width = 0.9;

    // Gather statistics for each group
    beeswarm_group_statistics = [];

    const groups = d3.flatGroup(filtered_records, r => x_func(r));

    let filtered_groups = [];
    let max_group_size = 0;

    groups.forEach(function(group, index) {
        // First part of a group[] entry (array) is the key values, the last entry is the array of
        // records matching those values
        let group_records = group[group.length-1];

        // Don't have a good way to show failed tests in a beeswarm plot,
        // as there's no Y value to use. So only show successful tests
        group_records = group_records.filter(r => r.result == "success");

        if (group_records.length == 0)
        {
            beeswarm_group_statistics.push([null, 0, 0, 0, 0, 0, 0]);
            return;
        }

        max_group_size = Math.max(max_group_size, group_records.length);
        filtered_groups.push(group_records);
    });

    console.log(`max_group_size = ${max_group_size}`);

    // Layout each filtered group separately
    filtered_groups.forEach(function(group_records, index) {

        // Sort by increasing current_value, for computing statistics. This is
        // crucial for d3.quantileSorted() to return correct results.
        group_records.sort(function(a,b) {
            return (+a.current_value) - (+b.current_value);
        });
        console.log('group_records', group_records);

        const min_value = +group_records[0].current_value;
        const max_value = +group_records[group_records.length-1].current_value;
        const median_value = d3.median(group_records,
            //@ts-ignore
            r => +r.current_value);
        const q1_value = d3.quantileSorted(group_records, 0.25,
            //@ts-ignore
            r => +r.current_value);
        const q3_value = d3.quantileSorted(group_records, 0.75,
            //@ts-ignore
            r => +r.current_value);
        console.log(`min ${min_value}, q1 ${q1_value}, median ${median_value}, q3 ${q3_value}, max ${max_value}`);

        const stats_center_x = overall_x_categories.indexOf(x_func(group_records[0]));

        beeswarm_group_statistics.push([x_func(group_records[0]), stats_center_x, min_value, q1_value, median_value, q3_value, max_value]);

        // Split the Y range into B threshold locations, where the kernels are anchored.
        const B = 100;

        let miny = group_records[0].y;
        let maxy = group_records[group_records.length-1].y;
        if (miny == maxy)
        {
            let t = miny;
            if (t < 1e-3)
            {
                miny = t - 0.01;
                maxy = t + 0.01;
            }
            else
            {
                miny = 0.9*t;
                maxy = 1.1*t;
            }
        }

        const yrange = maxy - miny;
        const step = yrange / B
        const bandwidth = 4.0 * step

        // Compute density contour from point Y values and anchor locations
        let anchor_range = [miny];
        let y = miny+step;
        while (y < maxy)
        {
            anchor_range.push(y);
            y += step;
        }
        const Y = group_records.map(r => r.y);
        const density_values = kde(epanechnikov(bandwidth), anchor_range, Y);
        const max_dens = Math.max(...density_values);

        // Set final X position, based on density contour and a bit of jittering
        // Also scale overall group width based on number of points in the group.
        const max_width = max_group_width * group_records.length / max_group_size;
        for (var i = 0; i < group_records.length; i++)
        {
            let n = group_records[i];

            // Set X point position to be on the density contour, based on its Y position
            const didx = Math.min(B-1, Math.floor((n.y-miny)/yrange*B));

            // Then, slightly quasi-randomly offset the X position to be inside of the contour
            n.x = n.x + density_values[didx] / max_dens * max_width * (vandercorput(i,3) - 0.5);
        }
    });
}

function update_plot()
{
    console.log(`update_plot()`, new Date());

    processing_data.value = true;

    // Title

    let extra_title = [];

    if (study.value != '')
        extra_title.push(`study "${study.value}"`);

    title = `${group.value} / ${test.value} `;
    if (extra_title.length > 0)
        title += `(${extra_title.join(", ")})`;

    // Data range

    data_subtitle = "";

    if (start_date.value != null && start_date.value != '')
    {
        let sd = dayjs(date_reverse(start_date.value)).format('DD-MM-YYYY');
        if (end_date.value != '')
        {
            let ed = dayjs(date_reverse(end_date.value)).format('DD-MM-YYYY');
            if (sd != ed)
                data_subtitle = `Queried ${sd} - ${ed} • `;
            else
                data_subtitle = `Queried ${sd} • `;
        }
        else
            data_subtitle = `Queried ${sd} - end • `;
    }
    else if (end_date.value != null && end_date.value != '')
    {
        let ed = dayjs(date_reverse(end_date.value)).format('DD-MM-YYYY');
        data_subtitle = `Queried start - ${ed} • `;
    }
    else
        data_subtitle = `Queried all • `;

    const rsd = fetched_records_date_range.value[0];
    const red = fetched_records_date_range.value[1];
    if (rsd != red)
        data_subtitle += `Data ${dayjs(rsd).format('DD-MM-YYYY')} - ${dayjs(red).format('DD-MM-YYYY')}`;
    else
        data_subtitle += `Data ${dayjs(rsd).format('DD-MM-YYYY')}`;

    // Subtitle, describing any filtering

    subtitle = "";
    let first = true;
    if (system.value.length > 0)
    {
        // XXX could special-case single value
        subtitle += `System=${toRaw(system.value)}`;
        first = false;
    }

    if (environment.value.length > 0)
    {
        if (!first)
            subtitle += " • ";
        subtitle += `Environment=${toRaw(environment.value)}`;
        first = false;
    }

    if (software_stack.value.length > 0)
    {
        if (!first)
            subtitle += " • ";
        subtitle += `Software stack=${toRaw(software_stack.value)}`;
        first = false;
    }

    for (let [param_name, param_values] of selected_parameter_filters.value)
    {
        if (param_values.length > 0) {
            if (!first)
                subtitle += " • ";
            let values = toRaw(param_values);
            subtitle += `${toRaw(param_name)}=${values}`;
            first = false;
        }
    }

    update_marker_quadtree();
    view_draw();

    // Legend
    console.log('color_categories', color_categories);

    processing_data.value = false;
    console.log('update_plot() done', new Date());
}

function update_marker_quadtree()
{
    const t0 = new Date().getTime();

    if (x_is_timestamp())
    {
        marker_quadtree = d3.quadtree(filtered_records,
            d => x_scale(d.timestamp),
            d => protected_y_scale(+d.current_value));
    }
    else
    {
        marker_quadtree = d3.quadtree(filtered_records,
            d => x_scale(d.x),
            d => protected_y_scale(d.y));
    }

    const t1 = new Date().getTime();
    console.log(`update_marker_quadtree(): took ${t1-t0}ms, ${marker_quadtree.size()} entries, extent ${marker_quadtree.extent()}`);
}

function x_variable_changed()
{
    filter_data();
    // X labels might need rotation
    resize_plot();
    update_plot();
}

function y_variable_changed()
{
    filter_data();
    reset_y_zoom();
    update_plot();
}

function color_variable_changed()
{
    update_color_and_shape_categories();
    // Right margin will have changed
    resize_plot();
    update_plot();
}

function shape_variable_changed()
{
    update_color_and_shape_categories();
    // Right margin will have changed
    resize_plot();
    update_plot();
}

function system_filter_changed()
{
    // Sort the values, as that is the order in which the multi-select shows them
    system.value.sort();
    reset_x_zoom();
    reset_y_zoom();
    filter_data();
    update_plot();
}

function environment_filter_changed()
{
    environment.value.sort();
    reset_x_zoom();
    reset_y_zoom();
    filter_data();
    update_plot();
}

function software_stack_filter_changed()
{
    software_stack.value.sort();
    reset_x_zoom();
    reset_y_zoom();
    filter_data();
    update_plot();
}

function parameter_filter_changed(param_value, param_name)
{
    console.log(`parameter_filter_changed(${param_name}, ${param_value}, ${typeof(param_value)})`);

    param_value.sort();
    selected_parameter_filters.value.set(param_name, param_value);

    console.log(`selected_parameter_filters (${selected_parameter_filters.value.size} entries):`);
    console.log(selected_parameter_filters.value);

    reset_x_zoom();
    reset_y_zoom();
    filter_data();
    update_plot();
}

function toggle_y_logscale()
{
    y_logscale.value = !y_logscale.value;
    y_zero.value = false;
    reset_y_zoom();
    update_plot();
}

function toggle_y_zero()
{
    y_zero.value = !y_zero.value;
    reset_y_zoom();
    update_plot();
}

function toggle_y_nice()
{
    y_nice.value = !y_nice.value;
    reset_y_zoom();
    update_plot();
}

function toggle_y_percentage_mode()
{
    y_percentage_mode.value = !y_percentage_mode.value;
    update_plot();
}

function toggle_y_boxplot()
{
    y_boxplot.value = !y_boxplot.value;
    if (y_boxplot.value)
        reset_y_zoom();
    update_plot();
}

function make_export_name()
{
    const f = d3.timeFormat("%Y%m%d-%H%M%S");
    return `${f(new Date())}-${group.value}-${test.value}-${y_variable.value}`;
}

function export_png()
{
    view_canvas.toBlob((blob) => saveAs(blob, make_export_name()+'.png'), "image/png");
}

function export_jpg()
{
    view_canvas.toBlob((blob) => saveAs(blob, make_export_name()+'.png'), "image/jpeg", 0.95);
}

function encode_parameter_list(values)
{
    const e = values.map((v) => encodeURIComponent(v));
    return e.join(',');
}

function decode_parameter_list(s)
{
    return s.split(',').map((vs) => decodeURIComponent(vs));
}

async function copy_test_name()
{
    try {
        const text = `${group.value}-${test.value}`;
        await navigator.clipboard.writeText(text);
    } catch (error) {
        log_error(`Failed to copy test name to clipboard: ${error}`);
    }
}

async function copy_state_url()
{
    try {
        let params = "";

        params += `study=${encodeURIComponent(study.value)}`;
        params += `&group=${encodeURIComponent(group.value)}`;
        params += `&test=${encodeURIComponent(test.value)}`;

        if (last_period.value > 0)
        {
            params += `&last=${last_period.value}`;
        }
        else
        {
            if (start_date.value != null)
            {
                if (start_date.value != '')
                {
                    // Follows date part of ISO 8601 format, i.e. 2026-04-04
                    params += `&start=${date_reverse(start_date.value)}`;
                }
                else
                    params += "&start=";
            }

            if (end_date.value != null)
            {
                if (end_date.value != '')
                    params += `&end=${date_reverse(end_date.value)}`;
                else
                    params += "&end=";
            }
        }

        params += `&x=${encodeURIComponent(x_variable.value)}`;
        params += `&y=${encodeURIComponent(y_variable.value)}`;
        params += `&color=${encodeURIComponent(color_variable.value)}`;
        params += `&shape=${encodeURIComponent(shape_variable.value)}`;

        // XXX could turn into single option plot=nice,logscale etc
        params += `&nice=${y_nice.value.toString()}`;
        params += `&zero=${y_zero.value.toString()}`;
        params += `&boxplot=${y_boxplot.value.toString()}`;
        params += `&logscale=${y_logscale.value.toString()}`;

        if (system.value.length > 0)
            params += `&f:system=${encode_parameter_list(system.value)}`;

        if (environment.value.length > 0)
            params += `&f:environment=${encode_parameter_list(environment.value)}`;

        if (software_stack.value.length > 0)
            params += `&f:software_stack=${encode_parameter_list(software_stack.value)}`;

        selected_parameter_filters.value.forEach((values, key) => {
            if (values.length > 0)
               params += `&f:${encodeURIComponent(key)}=${encode_parameter_list(values)}`;
        });

        if (ignored_grouping_parameters.value.size > 0)
        {
            const values = ignored_grouping_parameters.value.values();
            params += `&nogrouping=${Array.from(values).join(",")}`
        }

        if (selected_record.value != null)
            params += `&selected=${encodeURIComponent(selected_record.value.id)}`;
        if (y_percentage_mode.value)
            params += `&y_percentage_mode=true`;

        const current = URL.parse(window.location.href);
        let url = current.origin + current.pathname + '?' + params;

        await navigator.clipboard.writeText(url);

    } catch (error) {
        log_error(`Failed to copy URL to clipboard: ${error}`);
    }
}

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

function show_tooltip(event, d)
{
    const x = event.clientX;
    const y = event.clientY;

    let s = '<table class="tooltip-table">';
    s += `<tr><td><b>testcase id</b>          <td>${d.id}</tr>`;
    if (d.hash)
    {
        // EESSI testcase hash
        s += `<tr><td><b>testcase hash</b>       <td>${d.hash}</tr>`;
    }
    s += `
        <tr><td><b>timestamp</b>            <td>${TOOLTIP_FORMAT_DATETIME_LOCAL(d.timestamp)}</tr>
        <tr><td><b>timestamp</b>            <td>${TOOLTIP_FORMAT_DATETIME_UTC(d.timestamp)}</tr>
        `;

    if ([DisplayStyle.Success, DisplayStyle.Missing, DisplayStyle.Null].includes(d.display))
    {
        if (d.display == DisplayStyle.Success)
            s += `<tr><td><b>${y_variable.value}</b>  <td><b>${VALUE_FORMAT.format(d.current_value)} ${y_unit.value}</b></tr>`;
        else if (d.display == DisplayStyle.Missing)
            s += `<tr><td><b>${y_variable.value}</b>  <td><b style="color: red">missing</b></tr>`;
        else
            s += `<tr><td><b>${y_variable.value}</b>  <td><b style="color: red">null</b></tr>`;
    }
    else
    {
        const r = d.result.replace("<", "&lt;").replace(">", "&gt;");
        s += `<tr><td><b>result</b>             <td style="color: red">${r}`;
        if (d.fail_phase)
            s += ` (${d.fail_phase} phase)`;
        s += '</tr>';

        if (d.fail_reason)
            s += `<tr><td><b>fail reason</b>    <td style="color: red">${clamp_string(d.fail_reason)}</tr>`;
    }

    s += `
        <tr style="background-color: lightgrey"><td><b>system</b>               <td>${string_value(d.system)}</tr>
        <tr style="background-color: lightgrey"><td><b>environment</b>          <td>${string_value(d.environment)}</tr>
        <tr style="background-color: lightgrey"><td><b>software stack</b>       <td>${
            string_value(d.software_stack)} ${d.is_production_software_stack ? "(production)" : ""}</tr>
        <tr style="background-color: lightgrey"><td><b>study</b>                <td>${string_value(d.study)}</tr>
        `;

    // Show all parameter values set on the data point
    d.test_parameters.forEach(p => {
        const pn = clamp_string_middle(p.name, 40);
        s += `<tr style="background-color: lightgrey"><td><b>${pn}</b>    <td>${parameter_value(p)}</tr>`;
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

    s += '</table>';

    //console.log('tooltip html', s);
    d3.select('.tooltip-text').html(s);

    const rect = tooltip_div.node().getBoundingClientRect()

    //console.log('tooltip', x, y);
    const tooltip_width = 450;
    const right = x - 20;
    const left = right - tooltip_width;
    let top = y - 70;

    if (top + rect.height > window.innerHeight)
    {
        const bottom = window.innerHeight - 20;
        top = bottom - rect.height;
    }

    tooltip_div
        .style("opacity", 1)
        .style('left', `${left}px`)
        .style('width', `${tooltip_width}px`)
        .style('top', `${top}px`)
        ;
}

function hide_tooltip()
{
    tooltip_div
        //.transition()
            //.duration(50)
            .style('opacity', 0)
            .style('pointer-events', 'none')
            //.style('right', `3000px`)
            //.style('top', `3000px`)
            ;
}

// Mouse event offsetX/Y coordinates are in *displayed* resolution of the canvas

function mouse_over_graph(event)
{
    let graph_x = event.offsetX - VIEW_MARGIN_LEFT;
    let graph_y = event.offsetY - VIEW_MARGIN_TOP;
    return graph_x >= 0 && graph_x <= GRAPH_WIDTH && graph_y >= 0 && graph_y <= GRAPH_HEIGHT;
}

function mouse_over_x_brush(event)
{
    let brush_x = event.offsetX - BRUSH_X_LEFT;
    let brush_y = event.offsetY - BRUSH_X_TOP;
    return brush_x >= 0 && brush_x <= GRAPH_WIDTH && brush_y >= 0 && brush_y <= BRUSH_BAR_THICKNESS;
}
function mouse_over_x_brush_dragarea(event)
{
    return event.offsetX >= brush_x_selection[0]+BRUSH_HANDLE_WIDTH && event.offsetX <= brush_x_selection[1]-BRUSH_HANDLE_WIDTH;
}
function mouse_over_x_brush_left_handle(event)
{
    return event.offsetX >= brush_x_selection[0] && event.offsetX < brush_x_selection[0]+BRUSH_HANDLE_WIDTH;
}
function mouse_over_x_brush_right_handle(event)
{
    return event.offsetX >= brush_x_selection[1]-BRUSH_HANDLE_WIDTH && event.offsetX < brush_x_selection[1];
}

function mouse_over_y_brush(event)
{
    let brush_x = event.offsetX - BRUSH_Y_LEFT;
    let brush_y = event.offsetY - BRUSH_Y_TOP;
    return brush_x >= 0 && brush_x <= BRUSH_BAR_THICKNESS && brush_y >= 0 && brush_y <= GRAPH_HEIGHT;
}
function mouse_over_y_brush_dragarea(event)
{
    return event.offsetY >= brush_y_selection[0]+BRUSH_HANDLE_WIDTH && event.offsetY <= brush_y_selection[1]-BRUSH_HANDLE_WIDTH;
}
function mouse_over_y_brush_top_handle(event)
{
    return event.offsetY >= brush_y_selection[0] && event.offsetY < brush_y_selection[0]+BRUSH_HANDLE_WIDTH;
}
function mouse_over_y_brush_bottom_handle(event)
{
    return event.offsetY >= brush_y_selection[1]-BRUSH_HANDLE_WIDTH && event.offsetY < brush_y_selection[1];
}


function view_canvas_mousemove(event)
{
    //console.log(`view_canvas_mousemove() offset ${event.offsetX} ${event.offsetY}`);
    debug_last_mouse_offset = [event.offsetX, event.offsetY];

    if (mouse_mode == "translate")
    {
        const vx = mousedown_saved_brush_x_selection[1] - mousedown_saved_brush_x_selection[0];
        const vy = mousedown_saved_brush_y_selection[1] - mousedown_saved_brush_y_selection[0];
        const ndx = (event.offsetX - mousedown_offset[0]) / GRAPH_WIDTH;
        const ndy = (event.offsetY - mousedown_offset[1]) / GRAPH_HEIGHT;
        const dx = ndx * vx;
        const dy = ndy * vy;

        update_brush_x_selection(
            Math.floor(mousedown_saved_brush_x_selection[0] - dx),
            Math.floor(mousedown_saved_brush_x_selection[1] - dx)
        );

        update_brush_y_selection(
            Math.floor(mousedown_saved_brush_y_selection[0] - dy),
            Math.floor(mousedown_saved_brush_y_selection[1] - dy)
        );

        return;
    }
    else if (mouse_mode == "x-selection-translate")
    {
        const dx = event.offsetX - mousedown_offset[0];

        update_brush_x_selection(
            mousedown_saved_brush_x_selection[0] + dx,
            mousedown_saved_brush_x_selection[1] + dx
        );

        return;
    }
    else if (mouse_mode == "x-selection-left-change")
    {
        const dx = event.offsetX - mousedown_offset[0];
        const nx = mousedown_saved_brush_x_selection[0] + dx;

        if (nx+2*BRUSH_HANDLE_WIDTH < mousedown_saved_brush_x_selection[1]) {
            update_brush_x_selection(
                nx,
                mousedown_saved_brush_x_selection[1],
                true
            );
        }

        return;
    }
    else if (mouse_mode == "x-selection-right-change")
    {
        const dx = event.offsetX - mousedown_offset[0];
        const nx = mousedown_saved_brush_x_selection[1] + dx;

        if (nx-2*BRUSH_HANDLE_WIDTH > mousedown_saved_brush_x_selection[0]) {
            update_brush_x_selection(
                mousedown_saved_brush_x_selection[0],
                nx,
                true
            );
        }

        return;
    }
    else if (mouse_mode == "y-selection-translate")
    {
        const dy = event.offsetY - mousedown_offset[1];

        update_brush_y_selection(
            mousedown_saved_brush_y_selection[0] + dy,
            mousedown_saved_brush_y_selection[1] + dy
        );

        return;
    }
    else if (mouse_mode == "y-selection-top-change")
    {
        const dy = event.offsetY - mousedown_offset[1];
        const ny = mousedown_saved_brush_y_selection[0] + dy;

        if (ny+2*BRUSH_HANDLE_WIDTH < mousedown_saved_brush_y_selection[1]) {
            update_brush_y_selection(
                ny,
                mousedown_saved_brush_y_selection[1],
                true
            );
        }

        return;
    }
    else if (mouse_mode == "y-selection-bottom-change")
    {
        const dy = event.offsetY - mousedown_offset[1];
        const ny = mousedown_saved_brush_y_selection[1] + dy;

        if (ny-2*BRUSH_HANDLE_WIDTH > mousedown_saved_brush_y_selection[0]) {
            update_brush_y_selection(
                mousedown_saved_brush_y_selection[0],
                ny,
                true
            );
        }

        return;
    }

    // Check for highlighted marker
    if (mouse_over_graph(event))
    {
        const prev_highlighted_record = highlighted_record;
        highlighted_record = marker_quadtree.find(event.offsetX, event.offsetY, 6);
        //console.log('quadtree closest', highlighted_record);

        if (highlighted_record)
            show_tooltip(event, highlighted_record);
        else
            hide_tooltip();

        // Replot to show/hide highlight
        if (prev_highlighted_record != highlighted_record)
            view_draw(false);
    }
    else
    {
        if (highlighted_record)
        {
            hide_tooltip();
            highlighted_record = null;
            view_draw(false);
        }

        if (mouse_over_x_brush(event))
        {
            if (mouse_over_x_brush_dragarea(event))
                view_canvas.style.cursor = 'grab';
            else if (mouse_over_x_brush_left_handle(event) || mouse_over_x_brush_right_handle(event))
                view_canvas.style.cursor = 'col-resize';
            else
                view_canvas.style.cursor = 'crosshair';
        }
        else if (mouse_over_y_brush(event))
        {
            if (mouse_over_y_brush_dragarea(event))
                view_canvas.style.cursor = 'grab';
            else if (mouse_over_y_brush_top_handle(event) || mouse_over_y_brush_bottom_handle(event))
                view_canvas.style.cursor = 'row-resize';
            else
                view_canvas.style.cursor = 'crosshair';
        }
        else
            view_canvas.style.cursor = 'default';
    }
}

function view_canvas_mousedown(event)
{
    //console.log(`view_canvas_mousedown() button ${event.button}, offset ${event.offsetX},${event.offsetY}`);

    if (event.shiftDown || event.controlDown)
        return;

    if (mouse_mode != '')
        return;

    if (mouse_over_graph(event))
    {
        if (event.button == 0 && highlighted_record)
        {
            // Left down
            selected_record.value = highlighted_record;
            console.log('selected_record', selected_record);

            switch_to_tab('selection');

            update_plot();
        }
        else if (event.button == 2)
        {
            // Right button down
            mouse_mode = "translate";
            mousedown_offset = [event.offsetX, event.offsetY];
            mousedown_saved_brush_x_selection = [...brush_x_selection];
            mousedown_saved_brush_y_selection = [...brush_y_selection];
        }
    }
    else if (mouse_over_x_brush(event))
    {
        if (mouse_over_x_brush_dragarea(event))
        {
            mouse_mode = "x-selection-translate";
            mousedown_offset = [event.offsetX, event.offsetY];
            mousedown_saved_brush_x_selection = [...brush_x_selection];
        }
        else if (mouse_over_x_brush_left_handle(event))
        {
            mouse_mode = "x-selection-left-change";
            mousedown_offset = [event.offsetX, event.offsetY];
            mousedown_saved_brush_x_selection = [...brush_x_selection];
        }
        else if (mouse_over_x_brush_right_handle(event))
        {
            mouse_mode = "x-selection-right-change";
            mousedown_offset = [event.offsetX, event.offsetY];
            mousedown_saved_brush_x_selection = [...brush_x_selection];
        }
        else
        {
            reset_x_zoom();
            update_plot();
        }
    }
    else if (mouse_over_y_brush(event))
    {
        if (mouse_over_y_brush_dragarea(event))
        {
            mouse_mode = "y-selection-translate";
            mousedown_offset = [event.offsetX, event.offsetY];
            mousedown_saved_brush_y_selection = [...brush_y_selection];
        }
        else if (mouse_over_y_brush_top_handle(event))
        {
            mouse_mode = "y-selection-top-change";
            mousedown_offset = [event.offsetX, event.offsetY];
            mousedown_saved_brush_y_selection = [...brush_y_selection];
        }
        else if (mouse_over_y_brush_bottom_handle(event))
        {
            mouse_mode = "y-selection-bottom-change";
            mousedown_offset = [event.offsetX, event.offsetY];
            mousedown_saved_brush_y_selection = [...brush_y_selection];
        }
        else
        {
            reset_y_zoom();
            update_plot();
        }
    }
}

function view_canvas_mouseup(event)
{
    if (mouse_mode == "")
        return;

    mouse_mode = "";
}

function update_brush_x_selection(s0, s1, handle=false)
{
    const width = s1 - s0;

    if (s0 < BRUSH_X_LEFT)
    {
        s0 = BRUSH_X_LEFT;
        if (!handle)
            s1 = s0 + width;
    }
    else if (s1 > BRUSH_X_LEFT+GRAPH_WIDTH)
    {
        s1 = BRUSH_X_LEFT+GRAPH_WIDTH;
        if (!handle)
            s0 = s1 - width;
    }

    brush_x_selection = [s0, s1];

    const [t0, t1] = brush_x_selection.map(brush_x_scale.invert);
    console.log('new X selection', brush_x_selection, t0, t1);

    update_plot_x_range(t0, t1);
}

function update_brush_y_selection(s0, s1, handle=false)
{
    const height = s1 - s0;

    if (s0 < BRUSH_Y_TOP)
    {
        s0 = BRUSH_Y_TOP;
        if (!handle)
            s1 = s0 + height;
    }
    else if (s1 > BRUSH_Y_TOP+GRAPH_HEIGHT)
    {
        s1 = BRUSH_Y_TOP+GRAPH_HEIGHT;
        if (!handle)
            s0 = s1 - height;
    }

    brush_y_selection = [s0, s1];

    const [y1, y0] = brush_y_selection.map(brush_y_scale.invert);
    console.log('new Y selection', brush_y_selection, y0, y1);

    update_y_value_range(y0, y1);
}

function view_canvas_mousewheel(event)
{
    if (event.ctrlKey)
    {
        // Don't bother trying to stay current when the browser zoom is changed
        return;
    }

    //console.log(`view_canvas_mousewheel() deltaY=${event.deltaY}`);

    if (event.shiftKey)
    {
        // Zoom Y
        //console.log(`brush_y_scale domain ${brush_y_scale.domain()}, range ${brush_y_scale.range()}`);
        //console.log(`before zoom update brush_y_selection ${brush_y_selection}`);

        let dy = brush_y_selection[1] - brush_y_selection[0];
        let cy = brush_y_selection[0] + 0.5*dy;

        const ZOOM_STEP = 1.1;
        if (event.deltaY < 0)
            dy /= ZOOM_STEP;
        else
            dy *= ZOOM_STEP;

        update_brush_y_selection(
            Math.max(cy - 0.5*dy, VIEW_MARGIN_TOP),
            Math.min(cy + 0.5*dy, VIEW_MARGIN_TOP+GRAPH_HEIGHT)
        );
    }
    else
    {
        // Zoom X
        //console.log(`brush_x_scale domain ${brush_x_scale.domain()}, range ${brush_x_scale.range()}`);
        //console.log(`before zoom update brush_x_selection ${brush_x_selection}`);

        let dx = brush_x_selection[1] - brush_x_selection[0];
        let cx = brush_x_selection[0] + 0.5*dx;

        const ZOOM_STEP = 1.1;
        if (event.deltaY < 0)
            dx /= ZOOM_STEP;
        else
            dx *= ZOOM_STEP;

        update_brush_x_selection(
            Math.max(cx - 0.5*dx, VIEW_MARGIN_LEFT),
            Math.min(cx + 0.5*dx, VIEW_WIDTH-VIEW_MARGIN_RIGHT)
        );
    }
}

function view_canvas_mouseleave(event)
{
    hide_tooltip();
    mouse_mode = "";
}

function
switch_to_tab(tab)
{
    if(!import.meta.env.SSR){
        import('bootstrap').then((bs)=>{
            new bs.Tab(document.querySelector(`#nav-tab-${tab}`)).show();
        });
    }
}

// URL parsing

function paramGetInt(v)
{
    if (Array.isArray(v))
        v = v[0];
    return parseInt(v);
}

// XXX could be a bit nicer and actually only accept 0|1|true|false
function paramGetBool(v)
{
    if (Array.isArray(v))
        v = v[0];
    if (v == 'false' || parseInt(v) == 0)
        return false;
    return true;
}

function paramGetString(v, regexp: RegExp)
{
    if (Array.isArray(v))
        v = v[0];

    const m = v.match(regexp);

    if (m == null)
    {
        console.warn(`String-typed parameter value "${v}" does not match regexp "${regexp}"`);
        return null;
    }

    const matched_string = m[0];
    if (matched_string.length < v.length)
    {
        console.warn(`String-typed parameter value "${v}" only matched part of regex ${regexp}: "${matched_string}"`);
        return null;
    }

    return v;
}

// Parse the URL query string into the same shape vue-router's route.query had
function parse_url_query(): { [key: string]: string | string[] }
{
    const query: { [key: string]: string | string[] } = {};
    const params = new URLSearchParams(window.location.search);
    for (const key of new Set(params.keys()))
    {
        const values = params.getAll(key);
        query[key] = values.length == 1 ? values[0] : values;
    }
    return query;
}

function have_url_parameters()
{
    return (options_set_by_url.size + filters_set_by_url.size) > 0;
}

onMounted(async () => {

    // Plot setup
    setup_plot();

    // Force an initial resizing
    resize_plot();
    view_draw();

    view_canvas.addEventListener('contextmenu', event => event.preventDefault());
    view_canvas.addEventListener('mousemove', view_canvas_mousemove);
    view_canvas.addEventListener('mousedown', view_canvas_mousedown);
    view_canvas.addEventListener('mouseup', view_canvas_mouseup);
    // See https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event for
    // why wheel and not mousewheel (the latter is deprecated)
    view_canvas.addEventListener('wheel', view_canvas_mousewheel);
    view_canvas.addEventListener('mouseleave', view_canvas_mouseleave);

    // Make sure tab scrolls when it is switched to
    document.querySelector('[data-bs-target="#tab-logoutput"]')
      .addEventListener('shown.bs.tab', () => {
        const div = document.querySelector('#log-output');
        div.scrollTop = div.scrollHeight;
      });

    //
    // Parse URL params
    //

    const query = parse_url_query();
    console.log('query', query);

    let handled_params = new Set();
    options_set_by_url.clear();
    filters_set_by_url.clear();

    // Period

    if (Object.entries(query).length == 0)
    {
        // Default when loaded without any ULR parameters
        set_last_period(30);
    }
    else if ('last' in query)
    {
        if (query.last != '')
        {
            const last = paramGetInt(query.last);
            log_info(`Retrieving data for last ${last} days (URL)`);
            set_last_period(last);
            options_set_by_url.add('last');
        }
        else
            log_warning('Ignoring empty last= parameter, should specify an integer value (URL)');

        handled_params.add('last');
    }
    else if ('start' in query || 'end' in query)
    {
        set_last_period(0);

        if ('start' in query)
        {
            if (query.start != '')
            {
                log_info(`Setting start date to "${query.start}" (URL)`);
                const d = paramGetString(query.start, /[0-9]{4}-[0-9]{2}-[0-9]{2}/);

                if (d != null)
                {
                    start_date.value = date_reverse(d);
                    options_set_by_url.add('start');
                }
                else
                    log_warning(`Start date '${query.start}' has invalid format, should be yyyy-mm-dd (URL)`);
            }

            handled_params.add('start');
        }

        if ('end' in query)
        {
            if (query.end != '')
            {
                log_info(`Setting end date to "${query.end}" (URL)`);
                const d = paramGetString(query.end, /[0-9]{4}-[0-9]{2}-[0-9]{2}/);

                if (d != null)
                {
                    end_date.value = date_reverse(d);
                    options_set_by_url.add('end');
                }
                else
                    log_warning(`End date '${query.end}' has invalid format, should be yyyy-mm-dd (URL)`);
            }

            handled_params.add('end');
        }
    }
    else
    {
        // Default when having one or more URL parameters, but no date range specified
        set_last_period(0);
    }

    // X & Y

    if ('x' in query)
    {
        const value = paramGetString(query.x, /[A-Za-z0-9_]+/);
        if (value != null)
        {
            log_info(`Setting X variable to "${x_variable.value}" (URL)`);
            x_variable.value = value;
            options_set_by_url.add('x');
        }
        else
            log_warning('Ignoring empty x= value (URL)');

        handled_params.add('x');
    }

    if ('y' in query)
    {
        const value = paramGetString(query.y, /[A-Za-z0-9_]+/);
        if (value != null)
        {
            y_variable.value = value;
            log_info(`Setting Y variable to "${y_variable.value}" (URL)`);
            options_set_by_url.add('y');
        }
        else
            log_warning('Ignoring empty y= value (URL)');

        handled_params.add('y');
    }

    // Color & shape

    if ('color' in query)
    {
        const value = paramGetString(query.color, /[A-Za-z_]+/);
        if (value != null)
        {
            color_variable.value = value;
            log_info(`Setting color variable to "${color_variable.value}" (URL)`);
            options_set_by_url.add('color');
        }
        else
            log_warning('Ignoring empty color= value (URL)');
        handled_params.add('color');
    }

    if ('shape' in query)
    {
        const value = paramGetString(query.shape, /[A-Za-z_]+/);
        if (value != null)
        {
            shape_variable.value = value;
            log_info(`Setting shape variable to "${shape_variable.value}" (URL)`);
            options_set_by_url.add('shape');
        }
        else
            log_warning('Ignoring empty shape= value (URL)');
        handled_params.add('shape');
    }

    // Plot options

    if ('logscale' in query)
    {
        y_logscale.value = paramGetBool(query.logscale);
        log_info(`Setting Y logscale to ${y_logscale.value} (URL)`);
        handled_params.add('logscale');
        options_set_by_url.add('logscale');
    }

    if ('nice' in query)
    {
        y_nice.value = paramGetBool(query.nice);
        log_info(`Setting Y nice to ${y_nice.value} (URL)`);
        handled_params.add('nice');
        options_set_by_url.add('nice');
    }

    if ('zero' in query)
    {
        y_zero.value = paramGetBool(query.zero);
        log_info(`Setting Y zero to ${y_zero.value} (URL)`);
        handled_params.add('zero');
        options_set_by_url.add('zero');
    }

    if ('boxplot' in query)
    {
        y_boxplot.value = paramGetBool(query.boxplot);
        log_info(`Setting boxplot to ${y_boxplot.value} (URL)`);
        handled_params.add('boxplot');
        options_set_by_url.add('boxplot');
    }

    // Study

    if ('study' in query)
    {
        study.value = paramGetString(query.study, /[A-Za-z0-9_\.-]+/);
        log_info(`Setting study to "${study.value}" (URL)`);
        handled_params.add('study');
        options_set_by_url.add('study');
    }

    // Filters

    let system_values = new Set<string>();
    let environment_values = new Set<string>();
    let software_stack_values = new Set<string>();
    let parameter_values = new Map<string, Set<string|number>>();

    for (let [f_pname, valuestring] of Object.entries(query))
    {
        // f:<pname>
        if (!f_pname.startsWith('f:'))
            continue;

        const param_name = f_pname.substring(2);
        const param_values = decode_parameter_list(valuestring);

        param_values.forEach((pv) => {

            log_info(`Adding filter on parameter "${param_name}" for value "${pv}" (URL)`);
            if (param_name == "system")
                system_values.add(pv);
            else if (param_name == "environment")
                environment_values.add(pv);
            else if (param_name == "software_stack")
                software_stack_values.add(pv);
            else
            {
                if (!parameter_values.has(param_name))
                    parameter_values.set(param_name, new Set<string|number>());
                parameter_values.get(param_name).add(pv);
            }

            filters_set_by_url.add(param_name);

        });

        handled_params.add(f_pname);
    }

    system.value = Array.from(system_values).sort();
    environment.value = Array.from(environment_values).sort();
    software_stack.value = Array.from(software_stack_values).sort();

    for (let [pname, pvalues] of parameter_values) {
        selected_parameter_filters.value.set(pname, Array.from(pvalues).sort() as Array<string|number>);
    }

    if (system.value.length > 0)
        log_info(`[System] ${system.value}`);
    if (environment.value.length > 0)
        log_info(`[Environment] ${environment.value}`);
    if (software_stack.value.length > 0)
        log_info(`[Software stack] ${software_stack.value}`);
    for (let [pname, pvalues] of parameter_values)
        log_info(`[${pname}] ${selected_parameter_filters.value.get(pname)}`);

    if ('nogrouping' in query)
    {
        let gg = query.nogrouping;
        if (!Array.isArray(gg))
            gg = gg.split(",");
        ignored_grouping_parameters.value = new Set<string>(gg);
        handled_params.add('nogrouping');
    }

    if (ignored_grouping_parameters.value.size > 0)
    {
        const values = Array.from(ignored_grouping_parameters.value.values()).sort();
        log_info(`Ignoring line grouping for parameter(s) ${values.map(e => `"${e}"`).join(", ")} (URL)`);
    }

    let selected_record_id = "";

    if ('selected' in query)
    {
        if (!Array.isArray(query.selected))
            selected_record_id = query.selected;
        else
            log_warning(`Can only selected a single record ID in parameter "selected", ignoring (URL)`);

        handled_params.add('selected');
    }

    let percentage_mode = false;

    if ('y_percentage_mode' in query)
    {
        if (!Array.isArray(query.y_percentage_mode))
            percentage_mode = query.y_percentage_mode.toLowerCase() == "true";
        else
            log_warning(`y_percentage_mode parameter should be a single boolean, ignoring (URL)`);

        handled_params.add('y_percentage_mode');
    }

    // Check for unhandled URL options
    handled_params.add("group");
    handled_params.add("test");
    Object.keys(query).forEach((k) => {

        if (!handled_params.has(k))
            log_warning(`Ignoring unknown option "${k}", with value "${query[k]}" (URL)`);

    });

    await store.dispatch(`reframe/get_studies`);
    await store.dispatch(`reframe/get_groups`, {'study': study.value});

    if (!('group' in query))
        return;

    options_set_by_url.add('group');

    const g = paramGetString(query.group, /[A-Za-z0-9_]+/);

    if (g != null)
    {
        log_info(`Setting group to "${g}" (URL)`);

        group.value = g;
        if (await group_changed())
        {
            if ('test' in query)
            {
                options_set_by_url.add('test');

                const t = paramGetString(query.test, /[A-Za-z0-9_]+/);

                if (t != null)
                {
                    log_info(`Setting test to "${t}" (URL)`);

                    test.value = t;
                    await test_changed();

                    if (selected_record_id != "")
                    {
                        const found = filtered_records.find(r => r.id == selected_record_id)

                        selected_record.value = null;
                        if (found !== null)
                        {
                            selected_record.value = found;
                            switch_to_tab('selection');

                            if (percentage_mode)
                            {
                                log_info('Switching to percentage mode (URL)');
                                y_percentage_mode.value = true;
                            }

                            update_plot();
                        }
                        else if (percentage_mode)
                            log_warning('y_percentage_mode specified, but record selected not found, ignoring option (URL)');
                    }
                    else if (percentage_mode)
                        log_warning('y_percentage_mode specified, but not record selected, ignoring option (URL)');
                }
                else
                    log_warning(`Test value "${query.test}" requested does not match verification pattern, ignoring (URL)`);
            }
        }
    }
    else
        log_warning(`Group value "${query.group}" requested does not match verification pattern, ignoring (URL)`);

});

if(!import.meta.env.SSR){
    window.addEventListener("resize", () => {
        if (view_container.node())
        {
            let width = view_container.node().offsetWidth;
            let height = view_container.node().offsetHeight;
            console.log(`plot container resized to ${width},${height}`);
            if (width > 0 && height > 0)
            {
                resize_plot();
                view_draw();
            }
        }
    });
}

function view_draw(redraw_plot=true)
{
    const t0 = new Date().getTime();
    let points_drawn = 0;

    if (redraw_plot)
        points_drawn = draw_plot(plot_context, color_map, line_groups);

    view_context.resetTransform();
    //view_context.imageSmoothingEnabled = false;   // No effect here

    // Clear
    view_context.beginPath();
    view_context.fillStyle = "white";
    view_context.rect(0, 0, view_canvas.width, view_canvas.height);
    view_context.fill();

    // plot_canvas is already scaled by dpr itself, no need to scale when showing on-screen
    view_context.drawImage(plot_canvas, 0, 0);

    // Other elements on the visible canvas do need dpr scaling
    view_context.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Highlight marker
    if (highlighted_record)
    {
        //console.log('highlighted_record', highlighted_record);
        let cx, cy;
        if (x_is_timestamp())
        {
            cx = x_scale(highlighted_record.timestamp);
            cy = protected_y_scale(+highlighted_record.current_value);
        }
        else
        {
            cx = x_scale(highlighted_record.x);
            cy = protected_y_scale(highlighted_record.y);
        }

        view_context.fillStyle = 'none';
        view_context.strokeStyle = 'black';
        view_context.lineWidth = 3;
        view_context.beginPath();
        view_context.rect(cx-HIGHLIGHT_SIZE/2, cy-HIGHLIGHT_SIZE/2, HIGHLIGHT_SIZE, HIGHLIGHT_SIZE);
        view_context.stroke();
    }

    // Selection marker
    if (selected_record.value)
    {
        const SR = selected_record.value;
        const SID = SR.id;

        if (visible_records.some((e) => e.id == SID))
        {
            // Only draw selection outline if it the selected record is actually visible
            let cx, cy;
            if (x_is_timestamp())
            {
                cx = x_scale(SR.timestamp);
                cy = protected_y_scale(+SR.current_value);
            }
            else
            {
                cx = x_scale(SR.x);
                cy = protected_y_scale(SR.y);
            }

            if (cx >= VIEW_MARGIN_LEFT && cx <= VIEW_MARGIN_LEFT+GRAPH_WIDTH && cy >= VIEW_MARGIN_TOP && cy <= VIEW_MARGIN_TOP+GRAPH_HEIGHT)
            {
                view_context.fillStyle = 'none';
                view_context.strokeStyle = 'red';
                view_context.lineWidth = 3;
                view_context.beginPath();
                view_context.rect(cx-HIGHLIGHT_SIZE/2, cy-HIGHLIGHT_SIZE/2, HIGHLIGHT_SIZE, HIGHLIGHT_SIZE);
                view_context.stroke();
            }
        }
    }

    const t1 = new Date().getTime();

    console.log(`view_draw() done in ${(t1-t0)}ms`);

    if (DEBUG_PLOT)
    {
        // Helper lines to see canvas size
        view_context.lineWidth = 1;

        // Canvas cross
        view_context.strokeStyle = "magenta";
        view_context.beginPath();
            view_context.moveTo(0, 0);
            view_context.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
            view_context.moveTo(VIEW_WIDTH, 0);
            view_context.lineTo(0, VIEW_HEIGHT);
        view_context.stroke();

        // Margins
        view_context.strokeStyle = "orange";
        view_context.beginPath();
            view_context.moveTo(VIEW_MARGIN_LEFT, 0);
            view_context.lineTo(VIEW_MARGIN_LEFT, VIEW_HEIGHT);
            view_context.moveTo(VIEW_MARGIN_LEFT+GRAPH_WIDTH, 0);
            view_context.lineTo(VIEW_MARGIN_LEFT+GRAPH_WIDTH, VIEW_HEIGHT);

            view_context.moveTo(0, VIEW_MARGIN_TOP);
            view_context.lineTo(VIEW_WIDTH, VIEW_MARGIN_TOP);
            view_context.moveTo(0, VIEW_MARGIN_TOP+GRAPH_HEIGHT);
            view_context.lineTo(VIEW_WIDTH, VIEW_MARGIN_TOP+GRAPH_HEIGHT);
        view_context.stroke();

        // Mouse cross-hairs
        view_context.strokeStyle = "red";
        view_context.beginPath();
            view_context.moveTo(debug_last_mouse_offset[0], 0);
            view_context.lineTo(debug_last_mouse_offset[0], VIEW_HEIGHT);
            view_context.moveTo(0, debug_last_mouse_offset[1]);
            view_context.lineTo(VIEW_WIDTH, debug_last_mouse_offset[1]);
        view_context.stroke();

        // Drawing and canvas stats
        view_context.font = "13px sans-serif";
        view_context.fillStyle = "magenta";
        view_context.textAlign = "left";
        view_context.textBaseline = "top";
        view_context.fillText(`view draw: ${t1-t0}ms (${points_drawn} points)`, 5, 5);
        view_context.fillText(`view canvas: rendered ${view_canvas.width} x ${view_canvas.height}, displayed ${VIEW_WIDTH.toFixed(2)} x ${VIEW_HEIGHT.toFixed(2)}, devicePixelRatio = ${window.devicePixelRatio.toFixed(2)}`,
            5, 20);
        view_context.fillText(`view margins: left ${VIEW_MARGIN_LEFT}, right ${VIEW_MARGIN_RIGHT}`, 5, 35);
        view_context.fillText(`view margins: top ${VIEW_MARGIN_TOP}, bottom ${VIEW_MARGIN_BOTTOM}`, 5, 50);
        view_context.fillText(`graph: width ${GRAPH_WIDTH}, height ${GRAPH_HEIGHT}`, 5, 65);
        view_context.fillText(`mouse mode: ${mouse_mode}`, 5, 80);
    }
}

const CLIP_MARGIN = 5;

function draw_line_graph(ctx)
{
    // Clip rectangle. Slightly larger than the graph area to allow markers to be less clipped
    const GRAPH_CLIPPED_LEFT = VIEW_MARGIN_LEFT-CLIP_MARGIN;
    const GRAPH_CLIPPED_TOP = VIEW_MARGIN_TOP-CLIP_MARGIN;
    const GRAPH_CLIPPED_WIDTH = GRAPH_WIDTH+2*CLIP_MARGIN;
    const GRAPH_CLIPPED_HEIGHT = GRAPH_HEIGHT+2*CLIP_MARGIN;
    const GRAPH_CLIPPED_RIGHT = GRAPH_CLIPPED_LEFT + GRAPH_CLIPPED_WIDTH - 1;
    const GRAPH_CLIPPED_BOTTOM = GRAPH_CLIPPED_TOP + GRAPH_CLIPPED_HEIGHT - 1;

    ctx.beginPath();
    ctx.rect(GRAPH_CLIPPED_LEFT, GRAPH_CLIPPED_TOP, GRAPH_CLIPPED_WIDTH, GRAPH_CLIPPED_HEIGHT);
    ctx.clip();

    // Graph-local coordinates
    //ctx.translate(VIEW_MARGIN_LEFT, VIEW_MARGIN_TOP);
    // XXX idea: x and y scale currently take margins into account. could simply leave those off of the scales and use graph-local coordinates here

    // Lines

    console.log(structuredClone(line_groups))

    line_groups.forEach(line => {
        let d_prev = line[0];

        let use_failure_style = d_prev.display != DisplayStyle.Success;
        let last_color_func = color_func(d_prev);

        ctx.setLineDash(use_failure_style ? [2,3] : []);
        ctx.lineWidth = use_failure_style ? 1 : 2;
        // First record defines initial color for whole line. The only case where it can
        // change mid-line is if using coloring by software stack, while showing the production stack.
        // color_func() returns '#rrggbb', append 0xe5 for 0.9 opacity

        ctx.strokeStyle = color_map[color_func(d_prev)] + 'e5';

        ctx.beginPath();
        ctx.moveTo(x_scale(d_prev.timestamp), protected_y_scale(+d_prev.current_value));

        for (let i = 1; i < line.length; i++)
        {
            const d = line[i];

            const need_failure_style = d_prev.display != DisplayStyle.Success || d.display != DisplayStyle.Success;
            const current_color_func = color_func(d);

            if (need_failure_style != use_failure_style)
            {
                // Stroke line up to this point since the style will change
                ctx.stroke();

                // Start new path, from previous point
                ctx.beginPath();
                ctx.moveTo(x_scale(d_prev.timestamp), protected_y_scale(+d_prev.current_value));

                // Set line style (after beginPath)
                ctx.setLineDash(need_failure_style ? [2,3] : []);
                ctx.lineWidth = need_failure_style ? 1 : 2;

                use_failure_style = need_failure_style;
            }

            ctx.lineTo(x_scale(d.timestamp), protected_y_scale(+d.current_value));

            if (current_color_func != last_color_func)
            {
                // Update color style from here onwards
                ctx.stroke();
                ctx.strokeStyle = color_map[color_func(d)] + 'e5';
                ctx.beginPath();
                ctx.moveTo(x_scale(d.timestamp), protected_y_scale(+d.current_value));
            }

            last_color_func = current_color_func;
            d_prev = d;
        };

        ctx.stroke();
    })

    // Markers
    ctx.setLineDash([]);
    ctx.lineWidth = 2;

    const saved_transform = ctx.getTransform();
    filtered_records.forEach(d => {
        const x = x_scale(d.timestamp);
        let y = d.current_value == MISSING ? GRAPH_CLIPPED_BOTTOM : protected_y_scale(+d.current_value);
        // Do manual culling here, to avoid a lot of draw and transform calls when zoomed in
        // Is probably a minor speed up, line drawing would benefit more, but is somewhat
        // more complex to implement efficiently.
        if (x >= GRAPH_CLIPPED_LEFT && x <= GRAPH_CLIPPED_RIGHT && y >= GRAPH_CLIPPED_TOP && y <= GRAPH_CLIPPED_BOTTOM)
        {
            ctx.translate(x, y);
            ctx.fillStyle = ctx.strokeStyle = color_map[color_func(d)];

            const style = d.display;

            if (style == DisplayStyle.Success)
            {
                const draw_func = symbol_generator_map[shape_func(d)];

                ctx.beginPath();
                draw_func(ctx);
                ctx.fill();
            }
            else if (style == DisplayStyle.Failed)
                draw_symbol_failed(ctx);
            else
                draw_symbol_special(ctx, style);

            ctx.setTransform(saved_transform);
        }
    });

    return filtered_records.length;
}

function draw_beeswarm_graph(ctx)
{
    const GRAPH_CLIPPED_LEFT = VIEW_MARGIN_LEFT-CLIP_MARGIN;
    const GRAPH_CLIPPED_TOP = VIEW_MARGIN_TOP-CLIP_MARGIN;
    const GRAPH_CLIPPED_WIDTH = GRAPH_WIDTH+2*CLIP_MARGIN;
    const GRAPH_CLIPPED_HEIGHT = GRAPH_HEIGHT+2*CLIP_MARGIN;
    const GRAPH_CLIPPED_RIGHT = GRAPH_CLIPPED_LEFT + GRAPH_CLIPPED_WIDTH - 1;
    const GRAPH_CLIPPED_BOTTOM = GRAPH_CLIPPED_TOP + GRAPH_CLIPPED_HEIGHT - 1;

    if (y_boxplot.value)
    {
        // Box plot
        const HALF_BOX_WIDTH = 15;
        ctx.fillStyle = "white";
        ctx.lineWidth = 1;

        beeswarm_group_statistics.forEach(stats => {
            let [group_value, stats_center_x, min_y, q1_y, median_y, q3_y, max_y] = stats;
            console.log(group_value, stats_center_x, min_y, q1_y, median_y, q3_y, max_y);

            if (x_variable.value == color_variable.value)
                ctx.strokeStyle = color_map[group_value];
            else
                ctx.strokeStyle = 'black';

            const x = x_scale(stats_center_x);
            const p_min_y = protected_y_scale(min_y);
            const p_max_y = protected_y_scale(max_y);
            const p_q1_y = protected_y_scale(q1_y);
            const p_q3_y = protected_y_scale(q3_y);
            const p_median_y = protected_y_scale(median_y);

            ctx.beginPath();
                ctx.moveTo(x, p_min_y);
                ctx.lineTo(x, p_max_y);

                ctx.moveTo(x-HALF_BOX_WIDTH, p_max_y);
                ctx.lineTo(x+HALF_BOX_WIDTH, p_max_y);

                ctx.moveTo(x-HALF_BOX_WIDTH, p_min_y);
                ctx.lineTo(x+HALF_BOX_WIDTH, p_min_y);
            ctx.stroke();

            ctx.beginPath();
                ctx.rect(x-HALF_BOX_WIDTH, p_q1_y, 2*HALF_BOX_WIDTH, p_q3_y - p_q1_y)
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
                ctx.moveTo(x-HALF_BOX_WIDTH, p_median_y);
                ctx.lineTo(x+HALF_BOX_WIDTH, p_median_y);
            ctx.stroke();
        });

        return 0;
    }
    else
    {
        const saved_transform = ctx.getTransform();

        let points_drawn = 0;

        filtered_records.forEach(d => {
            const x = x_scale(d.x);
            const y = protected_y_scale(d.y);

            // Do manual culling here, to avoid a lot of draw and transform calls when zoomed in.
            // Is probably a minor speed up, line drawing would benefit more, but is somewhat
            // more complex to implement efficiently.
            if (x >= GRAPH_CLIPPED_LEFT && x <= GRAPH_CLIPPED_RIGHT && y >= GRAPH_CLIPPED_TOP && y <= GRAPH_CLIPPED_BOTTOM)
            {
                ctx.translate(x, y);
                ctx.fillStyle = color_map[color_func(d)];

                if (d.result == "success")
                {
                    const draw_func = symbol_generator_map[shape_func(d)];

                    ctx.beginPath();
                    draw_func(ctx);
                    ctx.fill();

                    points_drawn++;
                }
                // XXX need to figure out a good way to show failed tests (or even if we should show them).
                // they're also not included in the beeswarm records being layed out anyway
                //else
                //  draw_symbol_failed(ctx);

                ctx.setTransform(saved_transform);
            }
        });

        return points_drawn;
    }
}

/*
Can optimize drawing by using several layered canvas-es, even off-screen:
- titles, plot outline, legends, grid, axes
- plot lines and markers
- highlight

By redrawing only some of these during interaction, and keeping others static, we can save drawing time.
The highlight layer could even be a mini-canvas that is drawn at the position of the highlight using
the drawImage(image, dx, dy) coordinates

See https://stackoverflow.com/a/3008863 and https://stackoverflow.com/a/28800335

Note that we currently do not use multi-layered canvases, as performance has been
quite good, even for large numbers of points.
*/
function draw_plot(ctx, color_map, line_groups)
{
    console.log('draw_plot()')

    let points_drawn = 0;

    ctx.resetTransform();
    //ctx.translate(0.5, 0.5);
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    //console.log('draw_plot()', view_canvas.width, view_canvas.height, VIEW_WIDTH, VIEW_HEIGHT);
    // Clear with white, for PNG/JPG export
    ctx.beginPath();
    ctx.fillStyle = "white";
    ctx.rect(0, 0, view_canvas.width, view_canvas.height);
    ctx.fill();

    if (plot_message != '')
    {
        ctx.font = EMPTY_PLOT_FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "black";
        const lines = plot_message.split("\n");
        let y = VIEW_MARGIN_TOP+GRAPH_HEIGHT/2 - lines.length/2*20;
        const x = VIEW_MARGIN_LEFT+GRAPH_WIDTH/2;
        lines.forEach(l => {
            ctx.fillText(l, x, y);
            y += 20;
        });
        return 0;
    }
    else if (test.value == '')
    {
        ctx.font = EMPTY_PLOT_FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "black";
        ctx.fillText("No test selection made yet, see instructions below under Help", VIEW_MARGIN_LEFT+GRAPH_WIDTH/2, VIEW_MARGIN_TOP+GRAPH_HEIGHT/2);
        return 0;
    }
    else if (x_is_timestamp() && line_groups.length == 0)
    {
        ctx.font = EMPTY_PLOT_FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "black";
        ctx.fillText("No records to show", VIEW_MARGIN_LEFT+GRAPH_WIDTH/2, VIEW_MARGIN_TOP+GRAPH_HEIGHT/2);
        ctx.fillText("(either none in the retrieved selection, or none left after filtering)", VIEW_MARGIN_LEFT+GRAPH_WIDTH/2, VIEW_MARGIN_TOP+GRAPH_HEIGHT/2+20);
        return 0;
    }

    // Axes and grid
    ctx.save();

        ctx.font = TICK_LABEL_FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = "black";

        //
        // X ticks and labels
        //

        // Domain extent
        //let xdom = x_scale.domain();
        //ctx.fillText(x_tick_format(xdom[0]), VIEW_MARGIN_LEFT, VIEW_MARGIN_TOP+GRAPH_HEIGHT+10);
        //ctx.fillText(x_tick_format(xdom[1]), VIEW_MARGIN_LEFT+GRAPH_WIDTH, VIEW_MARGIN_TOP+GRAPH_HEIGHT+10);

        // Tick labels
        if (use_rotated_x_labels)
        {
            let saved_transform = ctx.getTransform();
            ctx.textAlign = "right";

            x_tick_values.forEach((tick, idx) => {
                ctx.setTransform(saved_transform);
                ctx.translate(x_scale(tick), VIEW_MARGIN_TOP+GRAPH_HEIGHT+10);
                ctx.rotate(-X_LABEL_ROTATION*Math.PI/180);
                ctx.fillText(x_tick_format(tick), 0, 0);
            });

            ctx.setTransform(saved_transform);
        }
        else
        {
            // We might need to skip drawing ticks to avoid overlap. Choice depends on graph
            // width and tick label width
            const label_width = ctx.measureText(x_tick_format(x_tick_values[0])).width;
            const y = VIEW_MARGIN_TOP+GRAPH_HEIGHT+10;
            let last_x = 0;
            x_tick_values.forEach((tick, idx) => {
                // Skip drawing tick if it would overlap with last drawn tick
                const x = x_scale(tick);
                if (x - last_x < label_width+10)
                    return;
                ctx.fillText(x_tick_format(tick), x, y);
                last_x = x;
            });
        }

        // Grid lines
        ctx.beginPath();
        ctx.strokeStyle = "lightgrey";

        if (!x_is_timestamp())
            ctx.setLineDash([2,3]);

        // Vertical lines at the ticks/categories
        x_tick_values.forEach(tick => {
            const x = x_scale(tick);
            ctx.moveTo(x, VIEW_MARGIN_TOP);
            ctx.lineTo(x, VIEW_MARGIN_TOP+GRAPH_HEIGHT);
        });

        ctx.stroke();
        ctx.setLineDash([]);

        // X variable
        ctx.font = XY_LABEL_FONT;
        ctx.fillText(x_variable.value, VIEW_MARGIN_LEFT+GRAPH_WIDTH/2,
            use_rotated_x_labels ? VIEW_HEIGHT-20 : VIEW_MARGIN_TOP+GRAPH_HEIGHT+30);

        //
        // Y ticks and labels
        //

        ctx.font = TICK_LABEL_FONT;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "black";

        //let ydom = y_scale.domain();
        //ctx.fillText(y_tick_format(ydom[1]), VIEW_MARGIN_LEFT-10, VIEW_MARGIN_TOP);
        //ctx.fillText(y_tick_format(ydom[0]), VIEW_MARGIN_LEFT-10, VIEW_MARGIN_TOP+GRAPH_HEIGHT);

        let grid_and_tick_y_scale = y_scale;
        let y_ticks = y_scale.ticks.apply(y_scale);

        // Tick labels
        if (y_percentage_mode.value)
        {
            const R = +selected_record.value.current_value;
            let max_perc = 100 * (y_scale.domain()[1] - R) / R;
            let min_perc = 100 * (y_scale.domain()[0] - R) / R;
            console.log(`value ${R}, extent ${y_scale.domain()}`)
            console.log(`perc ${min_perc}, ${max_perc}`);

            let perc_y_type = y_logscale.value ? d3.scaleLog : d3.scaleLinear;
            grid_and_tick_y_scale = perc_y_type([min_perc, max_perc], y_range);
            y_ticks = grid_and_tick_y_scale.ticks.apply(grid_and_tick_y_scale);
            console.log(`y_ticks ${y_ticks}`);

            // Tick label at each tick value
            y_ticks.forEach(tick => {
                ctx.fillText(y_tick_format(tick)+"%", VIEW_MARGIN_LEFT-10, grid_and_tick_y_scale(tick));
            });
        }
        else if (y_logscale.value)
        {
            // Show tick labels only for the powers of ten
            let [min_value, max_value] = y_scale.domain();
            let tick = min_value;
            while (tick <= max_value)
            {
                ctx.fillText(y_tick_format(tick), VIEW_MARGIN_LEFT-10, grid_and_tick_y_scale(tick));
                tick *= 10;
            }
        }
        else
        {
            // Tick label at each tick value
            y_ticks.forEach(tick => {
                ctx.fillText(y_tick_format(tick), VIEW_MARGIN_LEFT-10, grid_and_tick_y_scale(tick));
            });
        }

        // Grid lines for each tick value
        ctx.beginPath();
        ctx.strokeStyle = "lightgrey";
        y_ticks.forEach(tick => {
            const y = grid_and_tick_y_scale(tick);
            ctx.moveTo(VIEW_MARGIN_LEFT, y);
            ctx.lineTo(VIEW_MARGIN_LEFT+GRAPH_WIDTH, y);
        });
        ctx.stroke();

        if (y_percentage_mode.value)
        {
            // 0% line
            ctx.beginPath();
            ctx.strokeStyle = "black";
            const y = grid_and_tick_y_scale(0);
            ctx.moveTo(VIEW_MARGIN_LEFT, y);
            ctx.lineTo(VIEW_MARGIN_LEFT+GRAPH_WIDTH, y);
            ctx.stroke();
        }

        // Y axis label (rotated)
        ctx.font = XY_LABEL_FONT;
        let saved_transform = ctx.getTransform();
        //ctx.resetTransform();
        //ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        ctx.translate(50, VIEW_MARGIN_TOP+GRAPH_HEIGHT/2);
        ctx.rotate(-0.5*Math.PI);
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        let y_label = `${y_variable.value}`;
        if (y_unit.value != null)
            y_label += ` (${y_unit.value})`;
        if (y_logscale.value)
            y_label += " • logarithmic";
        ctx.fillText(y_label, 0, 0);
        ctx.setTransform(saved_transform);

    ctx.restore();

    // Graph outline
    ctx.strokeStyle = "black";
    ctx.beginPath();
    ctx.rect(VIEW_MARGIN_LEFT, VIEW_MARGIN_TOP, GRAPH_WIDTH, GRAPH_HEIGHT);
    ctx.stroke();

    // Draw the graph content itself
    ctx.save();
        if (x_is_timestamp())
            points_drawn = draw_line_graph(ctx);
        else
            points_drawn = draw_beeswarm_graph(ctx);
    ctx.restore();

    // X and Y zoom brushes
    {
        ctx.save();
            ctx.fillStyle = BRUSH_COLOR;
            ctx.lineWidth = 1;

            // X and Y selection boxes
            ctx.strokeStyle = BRUSH_COLOR;
            ctx.beginPath();
            ctx.rect(brush_x_selection[0], BRUSH_X_TOP, brush_x_selection[1]-brush_x_selection[0], BRUSH_BAR_THICKNESS);
            ctx.rect(BRUSH_Y_LEFT, brush_y_selection[0], BRUSH_BAR_THICKNESS, brush_y_selection[1]-brush_y_selection[0]);
            ctx.fill();

            // X and Y handles
            ctx.fillStyle = BRUSH_HANDLE_COLOR;
            // Left
            ctx.beginPath();
            ctx.moveTo(brush_x_selection[0], BRUSH_X_TOP);
            ctx.lineTo(brush_x_selection[0], BRUSH_X_TOP+BRUSH_BAR_THICKNESS);
            ctx.lineTo(brush_x_selection[0]+BRUSH_HANDLE_WIDTH, BRUSH_X_TOP+BRUSH_BAR_THICKNESS/2);
            ctx.fill();
            // Right
            ctx.beginPath();
            ctx.moveTo(brush_x_selection[1], BRUSH_X_TOP);
            ctx.lineTo(brush_x_selection[1]-BRUSH_HANDLE_WIDTH, BRUSH_X_TOP+BRUSH_BAR_THICKNESS/2);
            ctx.lineTo(brush_x_selection[1], BRUSH_X_TOP+BRUSH_BAR_THICKNESS);
            ctx.fill();
            // Top
            ctx.beginPath();
            ctx.moveTo(BRUSH_Y_LEFT, brush_y_selection[0]);
            ctx.lineTo(BRUSH_Y_LEFT+BRUSH_BAR_THICKNESS/2, brush_y_selection[0]+BRUSH_HANDLE_WIDTH);
            ctx.lineTo(BRUSH_Y_LEFT+BRUSH_BAR_THICKNESS, brush_y_selection[0]);
            ctx.fill();
            // Bottom
            ctx.beginPath();
            ctx.moveTo(BRUSH_Y_LEFT, brush_y_selection[1]);
            ctx.lineTo(BRUSH_Y_LEFT+BRUSH_BAR_THICKNESS, brush_y_selection[1]);
            ctx.lineTo(BRUSH_Y_LEFT+BRUSH_BAR_THICKNESS/2, brush_y_selection[1]-BRUSH_HANDLE_WIDTH);
            ctx.fill();

            // X and Y brush outlines
            ctx.strokeStyle = BRUSH_OUTLINE;
            ctx.beginPath();
            ctx.rect(BRUSH_X_LEFT, BRUSH_X_TOP, GRAPH_WIDTH, BRUSH_BAR_THICKNESS);
            ctx.rect(BRUSH_Y_LEFT, BRUSH_Y_TOP, BRUSH_BAR_THICKNESS, GRAPH_HEIGHT);
            ctx.stroke();
        ctx.restore();
    }

    // Title and subtitle

    let y;

    ctx.save();
        ctx.font = TITLE_FONT;
        ctx.textAlign = "center";
        ctx.fillStyle = "black";
        y = 20;
        ctx.fillText(title, VIEW_WIDTH/2, y);
        ctx.font = SUBTITLES_FONT;
        y += 16;
        if (data_subtitle != "")
        {
            ctx.fillText(data_subtitle, VIEW_WIDTH/2, y);
            y += 20;
        }
        if (subtitle != "")
            ctx.fillText(subtitle, VIEW_WIDTH/2, y);
    ctx.restore();

    // Color and shape legend

    ctx.save();
        ctx.translate(VIEW_MARGIN_LEFT+GRAPH_WIDTH+LEGEND_MARGIN_LEFT, VIEW_MARGIN_TOP);
        y = 0;

        if (color_variable.value != '')
        {
            let color_legend_variable = color_variable.value;

            // Variable name
            if (color_variable.value == "system")
                color_legend_variable = "System";
            else if (color_variable.value == "environment")
                color_legend_variable = "Environment";
            else if (color_variable.value == "software_stack")
                color_legend_variable = "Software stack";

            ctx.font = LEGEND_TITLE_FONT;
            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            ctx.fillStyle = "black";
            ctx.fillText(color_legend_variable, 0, y);
            y += 30;

            // Legend entries
            ctx.font = LEGEND_ENTRY_FONT;
            ctx.textBaseline = "middle";
            if (continuous_colormap)
            {
                // Want as full coverage of the colormap as possible. We currently draw all elements
                // (even though there might be thousands), which still seems to have good performance.

                const BH = 300; // Bar height
                const EH = 4;   // Item height
                const N = color_categories.length;

                let prev_my = 0;
                let last_drawn = false;
                color_categories.forEach((value, index) => {

                    const my = y + (index / color_categories.length)*BH;

                    // Value color block
                    let color = color_map[value];
                    ctx.beginPath();
                    ctx.fillStyle = color;
                    ctx.rect(0, my-0.5*LEGEND_COLOR_BLOCK_HEIGHT,
                        LEGEND_COLOR_BLOCK_WIDTH, LEGEND_COLOR_BLOCK_HEIGHT);
                    ctx.fill();

                    // Value label (only draw next one if it doesn't overlap one drawn previously)
                    if (my > prev_my+LEGEND_COLOR_BLOCK_HEIGHT+10)
                    {
                        ctx.fillStyle = "black";
                        ctx.fillText(value != MISSING ? value : "<missing>",
                            LEGEND_COLOR_BLOCK_WIDTH+LEGEND_BLOCK_TEXT_SEPARATION, my);

                        prev_my = my;
                        if (index == color_categories.length-1)
                            last_drawn = true;
                    }
                });

                // Draw the final label value
                if (!last_drawn)
                {
                    const last_value = color_categories[color_categories.length-1];
                    ctx.fillStyle = "black";
                    ctx.fillText(last_value != MISSING ? last_value : "<missing>",
                        LEGEND_COLOR_BLOCK_WIDTH+LEGEND_BLOCK_TEXT_SEPARATION, y+(color_categories.length-1)/color_categories.length*BH);
                }

                y += BH + LEGEND_ITEM_HEIGHT;
            }
            else
            {
                color_categories.forEach(value => {
                    let color = color_map[value];

                    ctx.fillStyle = "black";
                    ctx.fillText(value != MISSING ? value : "<missing>",
                        LEGEND_COLOR_BLOCK_WIDTH+LEGEND_BLOCK_TEXT_SEPARATION, y);

                    ctx.beginPath();
                    ctx.fillStyle = color;
                    ctx.rect(0, y-0.5*LEGEND_COLOR_BLOCK_HEIGHT,
                        LEGEND_COLOR_BLOCK_WIDTH, LEGEND_COLOR_BLOCK_HEIGHT);
                    ctx.fill();

                    y += LEGEND_ITEM_HEIGHT;
                });
            }

            y += 20;
        }

        if (shape_variable.value != '')
        {
            let shape_legend_variable = shape_variable.value;

            // Variable name
            if (shape_variable.value == "system")
                shape_legend_variable = "System";
            else if (shape_variable.value == "environment")
                shape_legend_variable = "Environment";
            else if (shape_variable.value == "software_stack")
                shape_legend_variable = "Software stack";

            ctx.font = LEGEND_TITLE_FONT;
            ctx.fillStyle = "black";
            ctx.fillText(shape_legend_variable, 0, y);
            y += 20;

            // Legend entries
            ctx.font = LEGEND_ENTRY_FONT;
            ctx.textBaseline = "middle";
            shape_categories.forEach(value => {
                const draw_func = symbol_generator_map[value];

                ctx.fillStyle = "black";
                ctx.fillText(value != MISSING ? value : "<missing>",
                    LEGEND_COLOR_BLOCK_WIDTH+LEGEND_BLOCK_TEXT_SEPARATION, y);

                ctx.strokeStyle = "#999";
                ctx.lineWidth = 2;

                const saved_transform = ctx.getTransform();
                ctx.translate(10, y);
                    ctx.beginPath();
                    draw_func(ctx);
                    ctx.stroke();
                ctx.setTransform(saved_transform);

                y += LEGEND_ITEM_HEIGHT;
            });
        }

    ctx.restore();

    console.log('draw_plot() drawing done')

    return points_drawn;
}

function
set_instructions(s)
{
    if (instructions.value == s)
        instructions.value = '';
    else
    {
        instructions.value = s;
        switch_to_tab('help');
    }
}

function
clamp_string(s, n=128)
{
    if (s.length > n)
        return s.substring(0, n) + '...';
    return s;
}

function
clamp_string_middle(s, n=128)
{
    if (s.length > n)
    {
        const visible = Math.floor((n - 3)/2);
        return s.substring(0, visible) + '...' + s.substring(s.length-visible, s.length);
    }
    return s;
}

function format_value(s)                        { return VALUE_FORMAT.format(s); }
function format_selection_date(d)               { return SELECTION_FORMAT_DATE(d); }
function format_selection_time(d)               { return SELECTION_FORMAT_TIME(d); }
function format_selection_timestamp_local(d)    { return SELECTION_FORMAT_DATETIME_LOCAL(d); }
function format_selection_timestamp_utc(d)      { return SELECTION_FORMAT_DATETIME_UTC(d); }

const LOG_OUTPUT_COLORS = {
    'info': 'black',
    'warning': 'orange',
    'error': 'red'
};

function
log_info(msg)
{
    const hhmmss = new Date().toTimeString().split(' ')[0]
    log_messages.push({'timestamp': hhmmss, 'level': 'info', 'msg': msg });

    console.log(`log_info(): ${msg}`);
}

function
log_clear()
{
    log_messages = [];
}

function
log_warning(msg)
{
    switch_to_tab('logoutput');

    const hhmmss = new Date().toTimeString().split(' ')[0]
    log_messages.push({'timestamp': hhmmss, 'level': 'warning', 'msg': 'WARNING: '+msg });

    const scrollToBottom = () => {
        const div = document.querySelector('#log-output');
        div.scrollTop = div.scrollHeight;
    };

    // Handles case where tab is already active
    nextTick(scrollToBottom);

    console.warn(`log_warning(): ${msg}`);
}

function
log_error(msg)
{
    switch_to_tab('logoutput');

    const hhmmss = new Date().toTimeString().split(' ')[0]
    log_messages.push({'timestamp': hhmmss, 'level': 'error', 'msg': 'ERROR: '+msg });

    const div = document.querySelector('#log-output');
    nextTick(() => div.scrollIntoView({'block': 'end'}));

    console.warn(`log_error(): ${msg}`);
}
</script>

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

input{
  width: 100%;
}

input[type="checkbox"]
{
  display: inline-block;
  width: auto;
}

/* Statistics in left column */

.record-stats-card {
    height: 150px;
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
  width: auto;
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

.push-button-active {
    background-color: rgb(40, 167, 69) !important;
    color: white;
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


.small-toggle-button {
  max-width: 30px;
  max-height: 24px;
  width: auto;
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

.small-toggle-button:hover {
  background-color: rgba(150,150,255,0.7);
}

.small-toggle-button-active {
  background-color: rgb(40, 167, 69) !important;
  color: white;
}


/* Status area */

.status-active {
  background: orange;
  color: white;
}

</style>

<style lang="scss">

// Dashboard

.flex-grow-1 {
  flex: 1;
}

.flex-shrink-1 {
  flex: 0 1;
}

.flex-grow-2 {
  flex: 2;
}

.fit-content{
  width:fit-content;
}

.fit-content-height{
  height: fit-content;
}

.w-70 {
  width: 70% !important;
  max-width: 70% !important;
}

.vh-10 {
  height: 10vh !important;
  max-height: 10vh !important;
}

.vh-15 {
  height: 15vh !important;
  max-height: 15vh !important;
}

.vh-16 {
  height: 16vh !important;
  max-height: 16vh !important;
}

.mh-20 {
  max-height: 20vh !important;
}

.vh-34 {
  height: 34vh !important;
  max-height: 34vh !important;
}

.vh-20 {
  height: 20vh !important;
  max-height: 20vh !important;
}

.vh-22 {
  height: 22vh !important;
  max-height: 22vh !important;
}

.vh-23 {
  height: 23vh !important;
  max-height: 23vh !important;
}

.vh-25 {
  height: 25vh !important;
  max-height: 25vh !important;
}

.vh-26 {
  height: 26vh !important;
  max-height: 26vh !important;
}

.vh-30 {
  height: 30vh !important;
  max-height: 30vh !important;
}

.vh-40 {
  height: 40vh !important;
  max-height: 40vh !important;
}

.vh-50 {
  height: 50vh !important;
  max-height: 50vh !important;
}

.vh-60 {
  height: 60vh !important;
  max-height: 60vh !important;
}

.vh-70 {
  height: 70vh !important;
  max-height: 70vh !important;
}

.vh-71 {
  height: 71vh !important;
  max-height: 71vh !important;
}

.vh-72 {
  height: 72vh !important;
  max-height: 72vh !important;
}

.vh-73 {
  height: 73vh !important;
  max-height: 73vh !important;
}


.vh-75 {
  height: 75vh !important;
  max-height: 75vh !important;
}

.vh-77 {
  height: 77vh !important;
  max-height: 77vh !important;
}

.vh-78 {
  height: 78vh !important;
  max-height: 78vh !important;
}

.vh-80 {
  height: 80vh !important;
  max-height: 80vh !important;
}

.vh-90 {
  height: 90vh !important;
  max-height: 90vh !important;
}

.add-y-scroll-only {
  overflow-x:hidden!important;
  overflow-y:auto!important;
}

</style>

/* Disabled scoped style, due to issues with D3 elements not picking up the CSS style */

<style>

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

<style scoped lang="css">
.tab-content {
  overflow: hidden;      /* stop it from spilling instead of clipping */
  height: 100%;          /* .tab-content is a flex-item of the vh-26 container, but is itself block-level for its children, so it needs an explicit height to hand down */
  display: flex;         /* optional but makes the next line reliable */
  flex-direction: column;
}

#tab-logoutput.active {
  height: 100%;           /* since .tab-content is now flex+column, this can be flex:1 1 auto instead */
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

#log-output {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}
</style>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped lang="scss">

.instructions {
    position:absolute;
    top:0rem;
    left:0px;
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

<style src="vue-multiselect/dist/vue-multiselect.min.css"></style>

<style>
span.multiselect__tag {
    background: rgb(40, 167, 69) !important;
}

.multiselect,
.multiselect__input,
.multiselect__single {
    font-family: inherit;
    font-size: 14px;
}

.multiselect {
    width: 100%;
    min-height: 18px;
    line-height: 18px;
}

.multiselect__input,
.multiselect__single {
    min-height: 14px;
    line-height: 14px;
}

.multiselect__current {
    line-height: 16px;
    min-height: 20px;
}

.multiselect__select {
    height: 16px;
}

.multiselect__spinner {
    height: 16px;
}

.multiselect__option {
    min-height: 20px;
    line-height: 16px;
    background: #eee;
    color: black;
}

.multiselect__option::after {
    line-height: 16px;
}

.multiselect__option--highlight {
    background: rgb(40, 167, 69);
    color: white;
}

.multiselect__content-wrapper {
  border-color: #ccc;
}

/* The rectangle with the caret */
.multiselect__select {
     /*background-color: blue;*/
}
</style>
