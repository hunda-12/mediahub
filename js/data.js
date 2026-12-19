/* Media Hub — seed mock data (no backend; persisted client-side in localStorage via js/store.js) */
const DATA = (() => {
  const teams = {
    photo:  { id:'photo',  name:'Photography',    short:'Photo',   lead:'nour' },
    design: { id:'design', name:'Graphic Design', short:'Design',  lead:'omar' },
    edit:   { id:'edit',   name:'Video Editing',  short:'Video',   lead:'youssef' }
  };

  const DEPT_ORDER = ['photo', 'design', 'edit'];

  const people = [
    { id:'maha',    name:'Miss Maha Hassan', username:'maha',    email:'maha@school.edu',    role:'admin',  team:'all',    title:'Media Program Director', color:'#ff5a2e', initials:'MH', active:true, joined:'September 2025' },
    { id:'nour',    name:'Nour Adel',        username:'nour',    email:'nour@school.edu',    role:'member', team:'photo',  title:'Photography Lead',       color:'#3f7fd6', initials:'NA', active:true, joined:'September 2026' },
    { id:'omar',    name:'Omar Khaled',      username:'omar',    email:'omar@school.edu',    role:'member', team:'design', title:'Graphic Design Lead',    color:'#e0592f', initials:'OK', active:true, joined:'September 2026' },
    { id:'youssef', name:'Youssef Tarek',    username:'youssef', email:'youssef@school.edu', role:'member', team:'edit',   title:'Video Editing Lead',     color:'#7c5cd6', initials:'YT', active:true, joined:'September 2026' },
    { id:'ali',     name:'Ali Mansour',      username:'ali',     email:'ali@school.edu',     role:'member', team:'photo',  title:'Photographer',           color:'#2f8f7a', initials:'AM', active:true, joined:'September 2026' },
    { id:'mariam',  name:'Mariam Fouad',     username:'mariam',  email:'mariam@school.edu',  role:'member', team:'photo',  title:'Photographer',           color:'#a1543f', initials:'MF', active:true, joined:'September 2026' },
    { id:'salma',   name:'Salma Tamer',      username:'salma',   email:'salma@school.edu',   role:'member', team:'design', title:'Graphic Designer',       color:'#c14a86', initials:'ST', active:true, joined:'September 2026' },
    { id:'ziad',    name:'Ziad Samir',       username:'ziad',    email:'ziad@school.edu',    role:'member', team:'design', title:'Graphic Designer',       color:'#4a6bd1', initials:'ZS', active:true, joined:'September 2026' },
    { id:'jana',    name:'Jana Farouk',      username:'jana',    email:'jana@school.edu',    role:'member', team:'edit',   title:'Video Editor',           color:'#b98a2e', initials:'JF', active:true, joined:'September 2026' },
    { id:'kareem',  name:'Kareem Nabil',     username:'kareem',  email:'kareem@school.edu',  role:'member', team:'edit',   title:'Video Editor',           color:'#5c8a3f', initials:'KN', active:true, joined:'September 2026' },
    { id:'hamza',   name:'Hamza Moustafa',   username:'hamza',   email:'hamza@school.edu',   role:'guest',  team:'none',   title:'Grade 12 · Guest',       color:'#6b7280', initials:'HM', active:true, joined:'This term' },
    { id:'laila',   name:'Laila Ibrahim',    username:'laila',   email:'laila@school.edu',   role:'guest',  team:'none',   title:'Grade 11 · Guest',       color:'#8b6f9e', initials:'LI', active:true, joined:'This term' }
  ];

  /* Normalized department memberships: allows one account to belong to multiple
     departments with an independent role ('lead' | 'member') in each. */
  const memberships = [
    { userId:'nour',    deptId:'photo',  deptRole:'lead',   addedAt:'2026-09-01', addedBy:'maha' },
    { userId:'ali',     deptId:'photo',  deptRole:'member', addedAt:'2026-09-05', addedBy:'maha' },
    { userId:'mariam',  deptId:'photo',  deptRole:'member', addedAt:'2026-09-05', addedBy:'maha' },
    { userId:'omar',    deptId:'design', deptRole:'lead',   addedAt:'2026-09-01', addedBy:'maha' },
    { userId:'salma',   deptId:'design', deptRole:'member', addedAt:'2026-09-06', addedBy:'maha' },
    { userId:'ziad',    deptId:'design', deptRole:'member', addedAt:'2026-09-06', addedBy:'maha' },
    { userId:'youssef', deptId:'edit',   deptRole:'lead',   addedAt:'2026-09-01', addedBy:'maha' },
    { userId:'jana',    deptId:'edit',   deptRole:'member', addedAt:'2026-09-07', addedBy:'maha' },
    { userId:'kareem',  deptId:'edit',   deptRole:'member', addedAt:'2026-09-07', addedBy:'maha' }
  ];

  /* Workflow statuses for every Normal Task and every Tree Subtask:
     - assigned_to_lead   : Created by Miss Maha, awaiting Team Leader review & publish
     - available          : Published by Team Leader to Available Tasks for dept members
     - in_progress        : Claimed by a member
     - submitted          : Member submitted work, awaiting Team Leader review
     - leader_revision    : Team Leader requested revision, returned to member
     - forwarded_to_admin : Team Leader approved & forwarded to Miss Maha
     - admin_revision     : Miss Maha requested revision, returned via Team Leader to member
     - approved           : Miss Maha gave final approval (Completed)
  */
  const tasks = [
    /* ---------- TREE TASK 1: Cross-department event coverage ---------- */
    {
      id:'t1',
      type:'tree',
      dept:null,
      team:'multi',
      title:'School Annual Event Coverage',
      desc:'Full cross-department coverage for the School Annual Event: photography set, highlight reel, poster, and Instagram pack.',
      createdBy:'maha',
      createdAt:'2026-12-12 09:00',
      priority:'high',
      deadline:'Mon 21 Dec',
      due:'2026-12-21',
      image:'assets/img/shoot-track.jpg',
      workflowStatus:'in_progress',
      status:'progress',
      assignee:null,
      leaderId:null,
      leaderInstructions:'',
      attachments:[
        { name:'event-run-of-show.pdf', type:'file', size:'1.2 MB' },
        { name:'stage-reference.jpg', type:'img', src:'assets/img/shoot-track.jpg', size:'312 KB' }
      ],
      comments:[
        { who:'maha', when:'2d ago', text:'Please keep visual tone consistent across the poster, carousel and highlight video.' },
        { who:'nour', when:'3h ago', text:'Track & opening frames are almost culled — will forward once Ali uploads v2.' }
      ],
      submissions:[],
      subtasks:[
        {
          id:'t1-s1', parentId:'t1',
          title:'Photograph the event',
          desc:'Shoot opening ceremony, awards stage, and audience reactions. Deliver 60 graded selects.',
          dept:'photo', team:'photo', leaderId:'nour',
          leaderInstructions:'Use 50mm for stage portraits and 24-70mm for wide hall shots. Keep shutter above 1/500.',
          priority:'high', deadline:'Sat 19 Dec', due:'2026-12-19',
          workflowStatus:'approved',
          assignee:'ali', claimedAt:'2026-12-13 10:15',
          attachments:[{ name:'shot-checklist.pdf', type:'file', size:'420 KB' }],
          submissions:[
            {
              id:'sub-t1-s1-v1', version:1, by:'ali', at:'2026-12-15 16:40',
              note:'Uploaded 64 graded selects from both ceremonies, exported at 2400px wide.',
              files:[
                { name:'annual-event-opening.jpg', type:'img', src:'assets/img/shoot-track.jpg', size:'480 KB' },
                { name:'annual-event-crowd.jpg', type:'img', src:'assets/img/shoot-basketball.jpg', size:'390 KB' }
              ],
              reviews:[
                { by:'nour', role:'lead', decision:'approve', note:'Crisp exposure and great variety of angles. Forwarding to Miss Maha.', at:'2026-12-15 18:05' },
                { by:'maha', role:'admin', decision:'approve', note:'Approved — strong set for the parent pack and press release.', at:'2026-12-16 09:20' }
              ]
            }
          ],
          revisionNote:'',
          finalApprovedBy:'maha', finalApprovedAt:'2026-12-16 09:20',
          comments:[{ who:'ali', when:'2d ago', text:'Both camera cards are backed up to Team Drive.' }]
        },
        {
          id:'t1-s2', parentId:'t1',
          title:'Create an event highlight video',
          desc:'60-second highlight reel for the main school channel with upbeat music bed and title cards.',
          dept:'edit', team:'edit', leaderId:'youssef',
          leaderInstructions:'Start with the crowd cheer, add lower-thirds for speakers, export H.264 1080p.',
          priority:'high', deadline:'Mon 21 Dec', due:'2026-12-21',
          workflowStatus:'forwarded_to_admin',
          assignee:'jana', claimedAt:'2026-12-14 09:30',
          attachments:[{ name:'music-bed-reference.mp3', type:'file', size:'4.1 MB' }],
          submissions:[
            {
              id:'sub-t1-s2-v1', version:1, by:'jana', at:'2026-12-17 15:20',
              note:'First 60s cut with synced stage audio and school LUT applied.',
              files:[
                { name:'highlight-reel-v1.mp4', type:'file', size:'84 MB' },
                { name:'highlight-thumbnail.jpg', type:'img', src:'assets/img/shoot-concert.jpg', size:'290 KB' }
              ],
              reviews:[
                { by:'youssef', role:'lead', decision:'approve', note:'Pacing and audio levels look great. Ready for final review from Miss Maha.', at:'2026-12-17 19:10' }
              ]
            }
          ],
          revisionNote:'',
          finalApprovedBy:null, finalApprovedAt:null,
          comments:[]
        },
        {
          id:'t1-s3', parentId:'t1',
          title:'Design the event poster',
          desc:'Print-ready A3 poster and digital vertical copy featuring the school crest and event schedule.',
          dept:'design', team:'design', leaderId:'omar',
          leaderInstructions:'Use the 2026 crest lockup from Brand Assets and leave 5mm bleed for print.',
          priority:'high', deadline:'Sat 19 Dec', due:'2026-12-19',
          workflowStatus:'submitted',
          assignee:'salma', claimedAt:'2026-12-14 11:00',
          attachments:[{ name:'copy-sheet.txt', type:'file', size:'4 KB' }],
          submissions:[
            {
              id:'sub-t1-s3-v1', version:1, by:'salma', at:'2026-12-17 12:05',
              note:'A3 poster draft v1 with sponsor footer and schedule grid.',
              files:[{ name:'event-poster-a3-v1.jpg', type:'img', src:'assets/img/asset-brand.jpg', size:'510 KB' }],
              reviews:[
                { by:'omar', role:'lead', decision:'revision', note:'Sponsor logo needs slightly more clear space at the bottom right. Please also brighten the headline contrast.', at:'2026-12-17 14:30' }
              ]
            },
            {
              id:'sub-t1-s3-v2', version:2, by:'salma', at:'2026-12-18 11:15',
              note:'Adjusted sponsor clear space to 8mm and bumped headline contrast for print readability.',
              files:[
                { name:'event-poster-a3-v2.jpg', type:'img', src:'assets/img/asset-brand.jpg', size:'528 KB' },
                { name:'event-poster-print.pdf', type:'file', size:'12.4 MB' }
              ],
              reviews:[]
            }
          ],
          revisionNote:'',
          finalApprovedBy:null, finalApprovedAt:null,
          comments:[]
        },
        {
          id:'t1-s4', parentId:'t1',
          title:'Create Instagram designs',
          desc:'Five-slide recap carousel plus story cover templates matching the event poster style.',
          dept:'design', team:'design', leaderId:'omar',
          leaderInstructions:'Pull approved photos from the Photography subtask folder.',
          priority:'medium', deadline:'Mon 21 Dec', due:'2026-12-21',
          workflowStatus:'available',
          assignee:null, claimedAt:null,
          attachments:[],
          submissions:[],
          revisionNote:'',
          finalApprovedBy:null, finalApprovedAt:null,
          comments:[]
        }
      ]
    },

    /* ---------- TREE TASK 2: Winter concert multi-dept ---------- */
    {
      id:'t2',
      type:'tree',
      dept:null,
      team:'multi',
      title:'Winter Concert Coverage & Promo',
      desc:'Coordinate photography, multicam recap video, and teaser graphics for the Winter Concert.',
      createdBy:'maha',
      createdAt:'2026-12-14 08:30',
      priority:'high',
      deadline:'Wed 23 Dec',
      due:'2026-12-23',
      image:'assets/img/shoot-concert.jpg',
      workflowStatus:'in_progress',
      status:'progress',
      assignee:null,
      leaderId:null,
      leaderInstructions:'',
      attachments:[{ name:'concert-program.pdf', type:'file', size:'890 KB' }],
      comments:[],
      submissions:[],
      subtasks:[
        {
          id:'t2-s1', parentId:'t2',
          title:'Sync three camera angles & rough cut',
          desc:'Sync cams A/B/C and assemble a 90-second recap cut for YouTube.',
          dept:'edit', team:'edit', leaderId:'youssef',
          leaderInstructions:'Patch the drift on Cam B after the intermission with a short B-roll cutaway.',
          priority:'high', deadline:'Tue 22 Dec', due:'2026-12-22',
          workflowStatus:'in_progress',
          assignee:'kareem', claimedAt:'2026-12-16 14:10',
          attachments:[{ name:'cam-sync-notes.txt', type:'file', size:'2 KB' }],
          submissions:[],
          revisionNote:'',
          finalApprovedBy:null, finalApprovedAt:null,
          comments:[]
        },
        {
          id:'t2-s2', parentId:'t2',
          title:'Stage lighting & rehearsal photos',
          desc:'Capture 25 atmospheric frames during dress rehearsal for promo banners.',
          dept:'photo', team:'photo', leaderId:'nour',
          leaderInstructions:'',
          priority:'medium', deadline:'Sun 20 Dec', due:'2026-12-20',
          workflowStatus:'assigned_to_lead',
          assignee:null, claimedAt:null,
          attachments:[],
          submissions:[],
          revisionNote:'',
          finalApprovedBy:null, finalApprovedAt:null,
          comments:[]
        },
        {
          id:'t2-s3', parentId:'t2',
          title:'YouTube thumbnail & story frame',
          desc:'Design 16:9 video thumbnail and matching 9:16 story teaser frame.',
          dept:'design', team:'design', leaderId:'omar',
          leaderInstructions:'',
          priority:'medium', deadline:'Wed 23 Dec', due:'2026-12-23',
          workflowStatus:'assigned_to_lead',
          assignee:null, claimedAt:null,
          attachments:[],
          submissions:[],
          revisionNote:'',
          finalApprovedBy:null, finalApprovedAt:null,
          comments:[]
        }
      ]
    },

    /* ---------- NORMAL TASKS across every workflow stage ---------- */
    {
      id:'t3', type:'normal', dept:'photo', team:'photo', leaderId:'nour',
      title:'Basketball semifinal — match gallery',
      desc:'Deliver 40 courtside selects from both halves for the school website and news feed.',
      createdBy:'maha', createdAt:'2026-12-13 10:00',
      priority:'high', deadline:'Today', due:'2026-12-18',
      image:'assets/img/shoot-basketball.jpg',
      leaderInstructions:'Prioritize dunk sequence and bench celebration frames.',
      workflowStatus:'forwarded_to_admin',
      status:'review',
      assignee:'mariam', claimedAt:'2026-12-14 08:40',
      attachments:[{ name:'match-brief.pdf', type:'file', size:'310 KB' }],
      submissions:[
        {
          id:'sub-t3-v1', version:1, by:'mariam', at:'2026-12-17 17:45',
          note:'42 selected frames graded and renamed according to delivery guide.',
          files:[
            { name:'semifinal-dunk-01.jpg', type:'img', src:'assets/img/shoot-basketball.jpg', size:'512 KB' },
            { name:'semifinal-gallery.zip', type:'file', size:'68 MB' }
          ],
          reviews:[
            { by:'nour', role:'lead', decision:'approve', note:'Sharp action shots throughout, naming matches our standard. Forwarding for final approval.', at:'2026-12-18 08:20' }
          ]
        }
      ],
      revisionNote:'', finalApprovedBy:null, finalApprovedAt:null,
      comments:[{ who:'mariam', when:'5h ago', text:'All 42 frames are uploaded in sequence.' }]
    },
    {
      id:'t4', type:'normal', dept:'design', team:'design', leaderId:'omar',
      title:'Book fair poster — A3 print',
      desc:'Print-ready A3 poster for the library hall entrance. Sponsor logo bottom right.',
      createdBy:'maha', createdAt:'2026-12-14 09:15',
      priority:'medium', deadline:'Sat 19 Dec', due:'2026-12-19',
      image:'assets/img/shoot-bookfair.jpg',
      leaderInstructions:'Warm paper palette; keep QR code 30mm square minimum.',
      workflowStatus:'leader_revision',
      status:'progress',
      assignee:'ziad', claimedAt:'2026-12-14 13:00',
      attachments:[{ name:'bookfair-copy.docx', type:'file', size:'45 KB' }],
      submissions:[
        {
          id:'sub-t4-v1', version:1, by:'ziad', at:'2026-12-16 15:10',
          note:'First layout draft with QR link and sponsor footer.',
          files:[{ name:'bookfair-poster-v1.jpg', type:'img', src:'assets/img/shoot-bookfair.jpg', size:'430 KB' }],
          reviews:[
            { by:'omar', role:'lead', decision:'revision', note:'Please increase date typography size by ~20% so it reads from across the hallway, and align the QR code with the right margin.', at:'2026-12-17 10:05' }
          ]
        }
      ],
      revisionNote:'Please increase date typography size by ~20% so it reads from across the hallway, and align the QR code with the right margin.',
      finalApprovedBy:null, finalApprovedAt:null,
      comments:[]
    },
    {
      id:'t5', type:'normal', dept:'photo', team:'photo', leaderId:'nour',
      title:'Staff portraits — studio reshoot',
      desc:'Four staff members missed the first portrait session. Book the studio and deliver clean headshots.',
      createdBy:'maha', createdAt:'2026-12-16 11:00',
      priority:'medium', deadline:'Tue 22 Dec', due:'2026-12-22',
      image:'assets/img/shoot-portrait.jpg',
      leaderInstructions:'Match the grey backdrop and two-light ratio from batch 1.',
      workflowStatus:'available',
      status:'todo',
      assignee:null, claimedAt:null,
      attachments:[],
      submissions:[],
      revisionNote:'', finalApprovedBy:null, finalApprovedAt:null,
      comments:[]
    },
    {
      id:'t6', type:'normal', dept:'edit', team:'edit', leaderId:'youssef',
      title:'Winter fair — 30 second teaser reel',
      desc:'Vertical 9:16 teaser cut for Instagram Reels and TikTok. Keep pacing snappy under 30 seconds.',
      createdBy:'maha', createdAt:'2026-12-16 12:20',
      priority:'medium', deadline:'Thu 24 Dec', due:'2026-12-24',
      image:'assets/img/asset-intro.jpg',
      leaderInstructions:'Use the 5s channel intro sting only at the end card.',
      workflowStatus:'available',
      status:'todo',
      assignee:null, claimedAt:null,
      attachments:[],
      submissions:[],
      revisionNote:'', finalApprovedBy:null, finalApprovedAt:null,
      comments:[]
    },
    {
      id:'t7', type:'normal', dept:'photo', team:'photo', leaderId:'nour',
      title:'Awards night — lighting & stage test',
      desc:'Test two-light setup and backdrop placement inside the auditorium prior to crew call.',
      createdBy:'maha', createdAt:'2026-12-18 07:45',
      priority:'high', deadline:'Sun 20 Dec', due:'2026-12-20',
      image:'assets/img/shoot-portrait.jpg',
      leaderInstructions:'',
      workflowStatus:'assigned_to_lead',
      status:'todo',
      assignee:null, claimedAt:null,
      attachments:[{ name:'auditorium-floorplan.pdf', type:'file', size:'620 KB' }],
      submissions:[],
      revisionNote:'', finalApprovedBy:null, finalApprovedAt:null,
      comments:[]
    },
    {
      id:'t8', type:'normal', dept:'design', team:'design', leaderId:'omar',
      title:'Instagram highlight covers — refresh',
      desc:'Create six minimal highlight icons matching the updated school crest and palette.',
      createdBy:'maha', createdAt:'2026-12-10 09:00',
      priority:'low', deadline:'Done 15 Dec', due:'2026-12-15',
      image:'assets/img/asset-gallery.jpg',
      leaderInstructions:'Export transparent PNGs at 1080×1920.',
      workflowStatus:'approved',
      status:'done',
      assignee:'salma', claimedAt:'2026-12-11 08:30',
      attachments:[],
      submissions:[
        {
          id:'sub-t8-v1', version:1, by:'salma', at:'2026-12-14 14:15',
          note:'All six highlight covers exported and uploaded.',
          files:[{ name:'highlight-covers-set.jpg', type:'img', src:'assets/img/asset-gallery.jpg', size:'340 KB' }],
          reviews:[
            { by:'omar', role:'lead', decision:'approve', note:'Clean and consistent icons.', at:'2026-12-14 16:00' },
            { by:'maha', role:'admin', decision:'approve', note:'Looks sharp — approved for the main account.', at:'2026-12-15 09:00' }
          ]
        }
      ],
      revisionNote:'', finalApprovedBy:'maha', finalApprovedAt:'2026-12-15 09:00',
      comments:[]
    },
    {
      id:'t9', type:'normal', dept:'edit', team:'edit', leaderId:'youssef',
      title:'Archive October raw footage',
      desc:'Organize and move raw October shoot cards into /media-archive/2026-10 with checksum verification.',
      createdBy:'maha', createdAt:'2026-12-17 09:00',
      priority:'low', deadline:'Fri 25 Dec', due:'2026-12-25',
      image:null,
      leaderInstructions:'',
      workflowStatus:'assigned_to_lead',
      status:'todo',
      assignee:null, claimedAt:null,
      attachments:[],
      submissions:[],
      revisionNote:'', finalApprovedBy:null, finalApprovedAt:null,
      comments:[]
    }
  ];

  const libraryFolders = [
    { id:'shared', name:'Shared Resources', dept:'all',    desc:'Resources available across all MediaHub departments.' },
    { id:'photo',  name:'Photography',      dept:'photo',  desc:'Camera guides, shoot selects, presets and portrait batches.' },
    { id:'design', name:'Graphic Design',   dept:'design', desc:'Poster exports, layouts, print specs and brand files.' },
    { id:'edit',   name:'Video Editing',    dept:'edit',   desc:'Project files, master edits, raw audio and LUT packs.' }
  ];

  const libraryCategories = ['Brand', 'Intros', 'Templates', 'Colour', 'Docs'];

  /* Unified shared Library resources spanning Team Drive & Assets */
  const libraryResources = [
    // ---- Assets ----
    { id:'res_a1', section:'assets', folderId:'shared', category:'Brand',     name:'Crest — primary lockup',    desc:'Official MediaHub & school crest lockup for print and digital posts.', fileName:'mediahub-crest-lockup.svg', kind:'SVG · PNG', type:'img',  size:'2.4 MB',  sizeBytes:2516582,  tags:['logo','brand','crest'],       visibility:'all',    uploadedBy:'maha', uploadedAt:'2026-12-17', img:'assets/img/asset-brand.jpg',      src:'assets/img/asset-brand.jpg' },
    { id:'res_a2', section:'assets', folderId:'edit',   category:'Intros',    name:'Channel intro — 5s',        desc:'Standard 5-second animated intro sting (1080p H.264) for all school videos.', fileName:'channel-intro-5s.mp4',    kind:'MP4 · 1080p', type:'vid', size:'48 MB',   sizeBytes:50331648, tags:['intro','video','branding'],   visibility:'team',   uploadedBy:'maha', uploadedAt:'2026-12-14', img:'assets/img/asset-intro.jpg',      src:'assets/img/asset-intro.jpg' },
    { id:'res_a3', section:'assets', folderId:'edit',   category:'Templates', name:'Lower thirds pack',         desc:'After Effects and Premiere Pro lower-third title templates.', fileName:'lower-thirds-pack.zip',   kind:'ZIP · AEP', type:'zip',  size:'112 MB',  sizeBytes:117440512,tags:['lower-thirds','video','aep'], visibility:'edit',   uploadedBy:'maha', uploadedAt:'2026-12-12', img:'assets/img/asset-gallery.jpg',    src:'' },
    { id:'res_a4', section:'assets', folderId:'edit',   category:'Colour',    name:'School LUT — warm',         desc:'Signature warm color grading LUT (.cube) for event recap reels.', fileName:'school-lut-warm.cube',    kind:'CUBE',      type:'file', size:'12 MB',   sizeBytes:12582912, tags:['lut','color','grading'],      visibility:'team',   uploadedBy:'maha', uploadedAt:'2026-12-11', img:'assets/img/shoot-concert.jpg',    src:'' },
    { id:'res_a5', section:'assets', folderId:'design', category:'Templates', name:'Event poster template',     desc:'Print-ready A3 layered PSD template with safe bleed and grid guides.', fileName:'event-poster-a3.psd',     kind:'PSD',       type:'img',  size:'86 MB',   sizeBytes:90177536, tags:['poster','psd','template'],    visibility:'design', uploadedBy:'maha', uploadedAt:'2026-12-09', img:'assets/img/shoot-track.jpg',      src:'assets/img/shoot-track.jpg' },
    { id:'res_a6', section:'assets', folderId:'shared', category:'Docs',      name:'Photo delivery checklist',  desc:'File naming, resolution, and export standards for every shoot.', fileName:'photo-delivery-guide.pdf', kind:'PDF',       type:'pdf',  size:'0.4 MB',  sizeBytes:419430,   tags:['guide','pdf','standards'],    visibility:'all',    uploadedBy:'maha', uploadedAt:'2026-12-05', img:'assets/img/shoot-basketball.jpg', src:'' },
    // ---- Team Drive ----
    { id:'res_d1', section:'drive',  folderId:'photo',  category:'Docs',      name:'Sports day — selects',      desc:'Curated courtside and track selects from Sports Day morning session.', fileName:'sports-day-selects.jpg',  kind:'JPG',       type:'img',  size:'312 MB',  sizeBytes:327155712,tags:['sports','selects','photo'],   visibility:'photo',  uploadedBy:'maha', uploadedAt:'2026-12-19', img:'assets/img/shoot-track.jpg',      src:'assets/img/shoot-track.jpg' },
    { id:'res_d2', section:'drive',  folderId:'edit',   category:'Intros',    name:'Sports day — master edit',  desc:'Approved final highlight master export for YouTube and assembly screen.', fileName:'sports-day-master.mp4',   kind:'MP4',       type:'vid',  size:'1.8 GB',  sizeBytes:1932735283,tags:['sports','master','edit'],    visibility:'team',   uploadedBy:'maha', uploadedAt:'2026-12-19', img:'assets/img/shoot-concert.jpg',    src:'assets/img/shoot-concert.jpg' },
    { id:'res_d3', section:'drive',  folderId:'edit',   category:'Templates', name:'Winter concert — multicam', desc:'Synced 3-camera Premiere Pro project archive for reference.', fileName:'winter-concert.zip',      kind:'ZIP · PRPROJ', type:'zip', size:'740 MB', sizeBytes:775946240,tags:['concert','multicam'],         visibility:'edit',   uploadedBy:'maha', uploadedAt:'2026-12-18', img:'assets/img/shoot-concert.jpg',    src:'' },
    { id:'res_d4', section:'drive',  folderId:'photo',  category:'Brand',     name:'Team portraits — batch 2',  desc:'Studio headshots exported for website directory and social highlights.', fileName:'team-portraits-b2.jpg',   kind:'JPG',       type:'img',  size:'188 MB',  sizeBytes:197132288,tags:['portraits','staff','photo'],  visibility:'photo',  uploadedBy:'maha', uploadedAt:'2026-12-18', img:'assets/img/shoot-portrait.jpg',   src:'assets/img/shoot-portrait.jpg' },
    { id:'res_d5', section:'drive',  folderId:'photo',  category:'Docs',      name:'Semi-final — courtside set',desc:'Action sequence gallery from the basketball semifinal.', fileName:'semifinal-courtside.jpg', kind:'JPG',       type:'img',  size:'96 MB',   sizeBytes:100663296,tags:['basketball','match'],         visibility:'team',   uploadedBy:'maha', uploadedAt:'2026-12-17', img:'assets/img/shoot-basketball.jpg', src:'assets/img/shoot-basketball.jpg' },
    { id:'res_d6', section:'drive',  folderId:'shared', category:'Docs',      name:'Book fair — wide shots',    desc:'Shared wide event photography cleared for all teams to reuse.', fileName:'bookfair-wide.jpg',       kind:'JPG',       type:'img',  size:'54 MB',   sizeBytes:56623104, tags:['bookfair','shared','event'],  visibility:'all',    uploadedBy:'maha', uploadedAt:'2026-12-15', img:'assets/img/shoot-bookfair.jpg',   src:'assets/img/shoot-bookfair.jpg' },
    { id:'res_d7', section:'drive',  folderId:'design', category:'Templates', name:'Poster exports — A3 print', desc:'CMYK print-ready PDF exports with crop marks.', fileName:'posters-a3-print.pdf',    kind:'PDF',       type:'pdf',  size:'28 MB',   sizeBytes:29360128, tags:['print','poster','pdf'],       visibility:'design', uploadedBy:'maha', uploadedAt:'2026-12-14', img:'assets/img/asset-gallery.jpg',    src:'' },
    { id:'res_d8', section:'drive',  folderId:'shared', category:'Docs',      name:'MediaHub brand guidelines', desc:'Typography, color palette, spacing, and logo clear-space rules.', fileName:'mediahub-guidelines.pdf', kind:'PDF',       type:'pdf',  size:'6.2 MB',  sizeBytes:6501171,  tags:['brand','guidelines','docs'],  visibility:'all',    uploadedBy:'maha', uploadedAt:'2026-12-10', img:'assets/img/asset-brand.jpg',      src:'' }
  ];

  // Legacy aliases kept for compatibility with existing views/share helpers
  const library = libraryResources.filter(r => r.section === 'assets');
  const drive = libraryResources.filter(r => r.section === 'drive');

  const course = {
    title:'Media Team Foundations',
    blurb:'Six short modules on how the team shoots, edits and ships. Finish them and the application opens.',
    modules:[
      { n:1, title:'How the media team works', meta:'Video · 6 min', done:true },
      { n:2, title:'Framing and exposure basics', meta:'Video · 11 min', done:true },
      { n:3, title:'Shooting for the edit', meta:'Video · 9 min', done:true },
      { n:4, title:'Editing: assembly to first cut', meta:'Video · 14 min', done:false },
      { n:5, title:'Design rules for school posts', meta:'Video · 8 min', done:false },
      { n:6, title:'Delivery standards and file naming', meta:'PDF · 4 min read', done:false }
    ]
  };

  const requests = [
    { id:'r1', person:'hamza', team:'design', when:'2 days ago', note:'I shoot and edit on my phone, and I built the multimedia class site. I want to do the match day graphics.' },
    { id:'r2', person:'laila', team:'photo',  when:'5 days ago', note:'I covered the book fair for the yearbook last term. I have my own camera and can shoot after school.' }
  ];

  const activity = [
    { who:'salma', text:'submitted v2 of “Design the event poster”', when:'12m' },
    { who:'nour',  text:'forwarded “Basketball semifinal — match gallery” to Miss Maha', when:'2h' },
    { who:'youssef', text:'forwarded “Create an event highlight video” to Miss Maha', when:'5h' },
    { who:'omar',  text:'published “Create Instagram designs” to Available Tasks', when:'1d' }
  ];

  const notifications = [
    { id:'n1', userId:'maha', icon:'checkCircle', title:'Youssef forwarded “Create an event highlight video” for final approval', detail:'School Annual Event Coverage · Video Editing', link:'/submission-reviews', at:'5h ago', read:false },
    { id:'n2', userId:'maha', icon:'checkCircle', title:'Nour forwarded “Basketball semifinal — match gallery” for final approval', detail:'Photography · submitted by Mariam', link:'/submission-reviews', at:'2h ago', read:false },
    { id:'n3', userId:'maha', icon:'userPlus', title:'Laila Ibrahim applied to join Photography', detail:'Pending review in Approvals', link:'/join-requests', at:'yesterday', read:true },
    { id:'n4', userId:'omar', icon:'upload', title:'Salma submitted v2 of “Design the event poster”', detail:'School Annual Event Coverage · awaiting your review', link:'/tasks/t1/sub/t1-s3', at:'12m ago', read:false },
    { id:'n5', userId:'omar', icon:'tasks', title:'New subtask assigned: “YouTube thumbnail & story frame”', detail:'Winter Concert Coverage & Promo · ready to publish', link:'/tasks/t2/sub/t2-s3', at:'1d ago', read:false },
    { id:'n6', userId:'nour', icon:'tasks', title:'New task assigned: “Awards night — lighting & stage test”', detail:'Review instructions and publish to Available Tasks', link:'/tasks/t7', at:'3h ago', read:false },
    { id:'n7', userId:'nour', icon:'tasks', title:'New subtask assigned: “Stage lighting & rehearsal photos”', detail:'Winter Concert Coverage & Promo · ready to publish', link:'/tasks/t2/sub/t2-s2', at:'1d ago', read:false },
    { id:'n8', userId:'youssef', icon:'tasks', title:'New task assigned: “Archive October raw footage”', detail:'Review instructions and publish to Available Tasks', link:'/tasks/t9', at:'6h ago', read:false },
    { id:'n9', userId:'ziad', icon:'clock', title:'Omar requested revision on “Book fair poster — A3 print”', detail:'Increase date size and align QR code', link:'/tasks/t4', at:'yesterday', read:false },
    { id:'n10', userId:'salma', icon:'tasks', title:'Available in Graphic Design: “Create Instagram designs”', detail:'School Annual Event Coverage · claim it now', link:'/available-tasks', at:'1d ago', read:false },
    { id:'n11', userId:'ali', icon:'checkCircle', title:'Miss Maha approved “Photograph the event”', detail:'School Annual Event Coverage · Final Approval given', link:'/tasks/t1/sub/t1-s1', at:'2d ago', read:true },
    { id:'n12', userId:'jana', icon:'arrowRight', title:'Youssef forwarded your highlight video to Miss Maha', detail:'Waiting for final approval', link:'/tasks/t1/sub/t1-s2', at:'5h ago', read:false }
  ];

  return { teams, DEPT_ORDER, people, memberships, tasks, libraryFolders, libraryCategories, libraryResources, library, drive, course, requests, activity, notifications };
})();
