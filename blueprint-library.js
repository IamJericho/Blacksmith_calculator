(function(){
  const panel=document.getElementById('blueprintLibraryPanel');if(!panel)return;
  panel.innerHTML='<h2>Blueprint Library</h2><p class="note">Blueprint Item Rating, Armor and Damage where recorded. Open Recipe details to view materials required per item.</p><div class="blueprint-search"><label for="blueprintSearch">Find a recipe<input id="blueprintSearch" class="form-control" type="search" placeholder="Search items or materials…"></label><label for="blueprintCategory">Category<select id="blueprintCategory" class="form-select"><option value="all">All categories</option></select></label></div><p id="blueprintCount" class="note" role="status" aria-live="polite"></p><div id="blueprintCards"></div>';
  const blueprintStats={"Enigmasaur": {"aliases": ["Enigma"], "itemRating": "9.27", "armor": "85.6", "durability": "416"}, "Acrocanthosaurus": {"aliases": ["Acro"], "itemRating": "8.66", "armor": "104.1"}, "Allosaurus": {"aliases": ["Allo"], "itemRating": "6.71", "armor": "123.4"}, "Ankylosaurus": {"aliases": ["Anky"], "itemRating": "6.26", "armor": "123.1"}, "Araneo": {"aliases": ["Araneo"], "itemRating": "6.76", "armor": "118.7"}, "Argentavis": {"aliases": ["Argy"], "itemRating": "6.72", "armor": "118.3"}, "Armadoggo": {"aliases": ["Armadog"], "itemRating": "6.42", "armor": "121.0"}, "Arthropluera": {"aliases": ["Arthro"], "itemRating": "6.68", "armor": "114.2"}, "Baryonyx": {"aliases": ["Bary"], "itemRating": "6.91", "armor": "110.9"}, "Basilisk": {"aliases": ["Basilisk"], "itemRating": "6.77", "armor": "122.9"}, "Basilosaurus": {"aliases": ["Basilo"], "itemRating": "5.96", "armor": "115.2"}, "Beelzebufo": {"aliases": ["Beelze"], "itemRating": "6.05", "armor": "119.5"}, "Bison": {"aliases": ["Bison"], "itemRating": "6.45", "armor": "122.7"}, "Brontosaurus Platform": {"aliases": ["Bronto Plat"], "itemRating": "5.85", "armor": "68.9"}, "Brontosaurus": {"aliases": ["Bronto"], "itemRating": "6.49", "armor": "57.8"}, "Burrowbuck": {"aliases": ["Burrowbuck"], "itemRating": "8.51", "armor": "102.7"}, "Carbonemys": {"aliases": ["Carbo"], "itemRating": "6.37", "armor": "53.2"}, "Carcharodontosaurus": {"aliases": ["Carch"], "itemRating": "6.76", "armor": "121.5"}, "Carnotaurus": {"aliases": ["Carno"], "itemRating": "6.45", "armor": "120.7"}, "Castoroides": {"aliases": ["Castoroid"], "itemRating": "5.80", "armor": "117.3"}, "Ceratosaurus": {"aliases": ["Cerato"], "itemRating": "5.67", "armor": "122.0"}, "Chalicotherium": {"aliases": ["Chali"], "itemRating": "6.64", "armor": "122.9"}, "Concavenator": {"aliases": ["Conca"], "itemRating": "7.92", "armor": "90.4"}, "Cryolophosaurus": {"aliases": ["Cryolo", "Crylo"], "itemRating": "9.82", "armor": "121.3"}, "Daeodon": {"aliases": ["Daeodon"], "itemRating": "6.89", "armor": "122.1"}, "Deinonychus (fluffy raptor)": {"aliases": ["Deinonychus (Fluffy Raptor)"], "itemRating": "9.44", "armor": "104.2"}, "Deinosuchus (big croc)": {"aliases": ["Deinosuchus (Big Croc)"], "itemRating": "6.76", "armor": "120.1"}, "Deinotherium": {"aliases": ["Deinotherium (Elephant)"], "itemRating": "6.91", "armor": "92.2"}, "Diplodocus": {"aliases": ["Diplo"], "itemRating": "6.57", "armor": "94.6"}, "Dire Bear": {"aliases": ["Dire Bear"], "itemRating": "6.85", "armor": "117.6"}, "Doedicurus": {"aliases": ["Doedic"], "itemRating": "6.51", "armor": "122.3"}, "Equus": {"aliases": ["Equus"], "itemRating": "6.53", "armor": "119.3"}, "Fasolasuchus": {"aliases": ["Fasola"], "itemRating": "6.46", "armor": "113.6"}, "Gacha": {"aliases": ["Gacha"], "itemRating": "6.94", "armor": "123.5"}, "Gallimimus": {"aliases": ["Galli"], "itemRating": "6.27", "armor": "120.2"}, "Gargantar": {"aliases": ["Gargantar"], "itemRating": "8.70", "armor": "103.5"}, "Gasbags": {"aliases": ["Gasbag"], "itemRating": "6.46", "armor": "120.0"}, "Giganotosaurus": {"aliases": ["Giga"], "itemRating": "5.90", "armor": "117.7"}, "Gigantoraptor": {"aliases": ["GigaRaptor"], "itemRating": "6.96", "armor": "123.3"}, "Helicoprion": {"aliases": ["Heli"], "itemRating": "6.57", "armor": "120.5"}, "Hyaenodon": {"aliases": ["Hyaena"], "itemRating": "6.07", "armor": "115.4"}, "Ichthyosaurus": {"aliases": ["Ichthy"], "itemRating": "9.94", "armor": "111.0"}, "Iguanodon": {"aliases": ["Iguana"], "itemRating": "6.74", "armor": "123.9"}, "Kaprosuchus": {"aliases": ["Kapro"], "itemRating": "6.11", "armor": "121.2"}, "Karkinos": {"aliases": ["Kark"], "itemRating": "6.19", "armor": "120.2"}, "Lumina": {"aliases": ["Lumina"], "itemRating": "9.31", "armor": "106.5"}, "Lymantria": {"aliases": ["Lymnatra"], "itemRating": "5.98", "armor": "116.4"}, "Maeguana": {"aliases": ["Mageguana"], "itemRating": "6.48", "armor": "121.4"}, "Magmasaur": {"aliases": ["Magma"], "itemRating": "6.57", "armor": "121.3"}, "Malwyn": {"aliases": ["Malwyn"], "itemRating": "6.97", "armor": "112.4"}, "Archelon": {"aliases": ["Arach", "Arch"], "itemRating": "6.54", "armor": "87.5"}, "Aurellax": {"aliases": ["Aura"], "itemRating": "6.52", "armor": "75.0"}, "Dreadnoughtus Platform": {"aliases": ["Dread"], "itemRating": "6.10", "armor": "70.3"}, "Grand Tortugar Platform (Not Capped 51.2 Armor)": {"aliases": ["Grand Tortuga"], "itemRating": "6.56", "armor": "51.2", "note": "Armor is not max."}, "Mammoth": {"aliases": ["Mammoth"], "itemRating": "6.59", "armor": "123.3"}, "Managarmr": {"aliases": ["Mana"], "itemRating": "5.63", "armor": "110.5"}, "Manta": {"aliases": ["Manta"], "itemRating": "9.81", "armor": "122.2"}, "Mantis": {"aliases": ["Mantis"], "itemRating": "5.65", "armor": "121.3"}, "Megachelon Platform": {"aliases": ["Megachelon"], "itemRating": "6.58", "armor": "100.4"}, "Megalania": {"aliases": ["Megalania"], "itemRating": "5.98", "armor": "110.5"}, "Megaloceros": {"aliases": ["Megaloceros (Deer)"], "itemRating": "6.88", "armor": "118.4"}, "Megalodon": {"aliases": ["Megalodon"], "itemRating": "5.77", "armor": "110.6"}, "Megalosaurus": {"aliases": ["Megalo (Sleepy Dino)"], "itemRating": "6.98", "armor": "124.0"}, "Megaraptor": {"aliases": ["Megaraptor"], "itemRating": "6.96", "armor": "119.6"}, "Megatherium": {"aliases": ["Megatherium"], "itemRating": "6.43", "armor": "117.9"}, "Morellatops": {"aliases": ["Morellatops"], "itemRating": "6.35", "armor": "121.2"}, "Mosasaurus Platform": {"aliases": ["Mosa Plat"], "itemRating": "6.69", "armor": "121.1"}, "Ossidon": {"aliases": ["Ossi"], "itemRating": "6.55", "armor": "123.4"}, "Pachy": {"aliases": ["Pachy"], "itemRating": "7.95", "armor": "105.4"}, "Pachyrhinosaurus": {"aliases": ["Pachyrhino"], "itemRating": "6.81", "armor": "101.2"}, "Palaeoctopus": {"aliases": ["Octopus"], "itemRating": "9.87", "armor": "103.7"}, "Paracer Platform": {"aliases": ["Para Plat"], "itemRating": "6.40", "armor": "97.3"}, "Pararacer": {"aliases": ["Para"], "itemRating": "6.72", "armor": "97.3", "displayName": "Paraceratherium"}, "Parasaur": {"aliases": ["Parasuar"], "itemRating": "6.23", "armor": "114.0"}, "Pelagornis": {"aliases": ["Pelagoarnis"], "itemRating": "6.86", "armor": "120.0"}, "Phiomia": {"aliases": ["Phiomia"], "itemRating": "8.87", "armor": "113.1"}, "Plesiosaur Platform": {"aliases": ["Plesi Plat"], "itemRating": "6.27", "armor": "119.8"}, "Plesiosaur": {"aliases": ["Plesi"], "itemRating": "6.60", "armor": "122.3"}, "Pteranodon": {"aliases": ["Pt"], "itemRating": "6.38", "armor": "111.8"}, "Pulmonoscorpius": {"aliases": ["Scorpion"], "itemRating": "6.60", "armor": "122.6"}, "Quetzal Platform": {"aliases": ["Quetz Plat"], "itemRating": "6.39", "armor": "73.5"}, "Quetzal": {"aliases": ["Quetz"], "itemRating": "6.13", "armor": "71.3"}, "Raptor": {"aliases": ["Raptor"], "itemRating": "6.43", "armor": "115.5"}, "Ravager": {"aliases": ["Ravager"], "itemRating": "6.98", "armor": "122.6"}, "Rex": {"aliases": ["Rex"], "itemRating": "6.36", "armor": "121.0"}, "Rock Golem": {"aliases": ["Rock Golem"], "itemRating": "5.98", "armor": "70.1"}, "Roll Rat": {"aliases": ["Roll Rat"], "itemRating": "6.62", "armor": "122.5"}, "Sabertooth": {"aliases": ["Saber"], "itemRating": "6.56", "armor": "119.9"}, "Sarco": {"aliases": ["Sarco"], "itemRating": "6.29", "armor": "114.3"}, "Shastasaurus Submarine": {"aliases": ["Shasta"], "itemRating": "6.37", "armor": "121.7"}, "Snow Owl": {"aliases": ["Snow Owl"], "itemRating": "5.93", "armor": "118.6"}, "Solwyn": {"aliases": ["Solwyn"], "itemRating": "5.12", "armor": "123.1"}, "Spino": {"aliases": ["Spino"], "itemRating": "6.97", "armor": "117.8"}, "Stegosaurus": {"aliases": ["Stego"], "itemRating": "5.56", "armor": "64.5"}, "Tapejara": {"aliases": ["Tapi"], "itemRating": "6.78", "armor": "123.2"}, "Terror Bird": {"aliases": ["Terror Bird"], "itemRating": "6.32", "armor": "112.0"}, "Thorny Dragon": {"aliases": ["Thorny Dragon"], "itemRating": "6.67", "armor": "111.7"}, "Thylacoleo": {"aliases": ["Thyla"], "itemRating": "6.68", "armor": "123.2"}, "Tidepup": {"aliases": ["Tidepup"], "itemRating": "8.65", "armor": "105.3"}, "Trike": {"aliases": ["Trike"], "itemRating": "6.60", "armor": "123.5"}, "Umbra": {"aliases": ["Umbra"], "itemRating": "8.31", "armor": "124.0"}, "Velonasaur": {"aliases": ["Velo"], "itemRating": "6.49", "armor": "117.3"}, "Woolly Rhino": {"aliases": ["Wooly Rhino"], "itemRating": "6.31", "armor": "121.6"}, "Xiphactinus": {"aliases": ["Xi"], "itemRating": "5.99", "armor": "117.2"}, "Yi Ling": {"aliases": ["Yi Ling"], "itemRating": "6.99", "armor": "121.6"}, "Yutyrannus": {"aliases": ["Yuty"], "itemRating": "6.65", "armor": "117.6"}, "Boaratos": {"aliases": ["Boaratos"], "itemRating": "13.24", "armor": "112.7"}, "Cerberax": {"aliases": ["Cerberus"], "itemRating": "7.52", "armor": "116.9"}, "Desmodus": {"aliases": ["Desmo"], "itemRating": "6.65", "armor": "104.8"}, "Dunkleosteus": {"aliases": ["Dunky"], "itemRating": "6.42", "armor": "119.2"}, "Mosasaurus": {"aliases": ["Mosa"], "itemRating": "6.95", "armor": "113.5"}, "Procoptodon": {"aliases": ["Kangroo"], "itemRating": "9.78", "armor": "115.1"}, "Rhynio": {"aliases": ["Rhynio"], "itemRating": "6.47", "armor": "74.0"}, "Rock Drake": {"aliases": ["Rockdrake"], "itemRating": "6.61", "armor": "121.2"}, "Tusoteuthis": {"aliases": ["Tuso"], "itemRating": "6.41", "armor": "113.2"}, "Therizinosaurus": {"aliases": ["Theri"], "itemRating": "7.55", "armor": "124.00"}, "Hazmat Boots": {"aliases": ["Hazmat Boots"], "itemRating": "18.81", "durability": "1116"}, "Hazmat Gloves": {"aliases": ["Hazmat Gloves"], "itemRating": "15.96", "durability": "1110"}, "Hazmat Helm": {"aliases": ["Hazmat Helm"], "itemRating": "16.87", "durability": "1119"}, "Hazmat Legs": {"aliases": ["Hazmat Legs"], "itemRating": "16.08", "durability": "1044"}, "Hazmat Chest": {"aliases": ["Hazmat Chest"], "itemRating": "12.60", "durability": "1105"}, "Arctic Boots": {"aliases": ["Arctic Boots"], "itemRating": "19.99", "durability": "1218"}, "Arctic Gloves": {"aliases": ["Arctic Gloves"], "itemRating": "24.49", "durability": "1172"}, "Arctic Helm": {"aliases": ["Arctic Helm"], "itemRating": "22.89", "durability": "1486"}, "Arctic Legs": {"aliases": ["Arctic Legs"], "itemRating": "26.81", "durability": "1237"}, "Arctic Chest": {"aliases": ["Arctic Chest"], "itemRating": "26.01", "durability": "1247"}, "Fur Boots": {"aliases": ["Fur Boots"], "itemRating": "26.24", "durability": "1455"}, "Fur Helm": {"aliases": ["Fur Helm"], "itemRating": "26.23", "durability": "1934"}, "Fur Chest": {"aliases": ["Fur Chest"], "itemRating": "20.09", "durability": "1298"}, "Fur Gloves": {"aliases": ["Fur Gloves"], "itemRating": "26.49", "durability": "1609"}, "Fur Legs": {"aliases": ["Fur Legs"], "itemRating": "17.29", "durability": "1290"}, "Flak Boots": {"aliases": ["Flak Boots"], "itemRating": "41.43", "durability": "1800"}, "Flak Helm": {"aliases": ["Flak Helm"], "itemRating": "37.50", "durability": "1878"}, "Flak Chest": {"aliases": ["Flak Chest"], "itemRating": "43.39", "durability": "1804"}, "Flak Gloves": {"aliases": ["Flak Gloves"], "itemRating": "25.57", "durability": "1965"}, "Flak Legs": {"aliases": ["Flak Legs"], "itemRating": "37.63", "durability": "2006"}, "Gas Mask": {"aliases": ["Gas Mask"], "itemRating": "3.35", "durability": "152"}, "Glider Suit - (Not Max)": {"aliases": ["Glider Suit"], "itemRating": "8.79", "durability": "4447"}, "Scuba Flippers": {"aliases": ["Scuba Flippers"], "itemRating": "7.19", "durability": "341"}, "Scuba Legs": {"aliases": ["Scuba Legs"], "itemRating": "9.48", "durability": "187"}, "Scuba Mask": {"aliases": ["Scuba Mask"], "itemRating": "9.13", "durability": "234"}, "Scuba Tank": {"aliases": ["Scuba Tank"], "itemRating": "6.14", "durability": "264"}};
  const entries=[],labels={regular:'Regular Saddles',platform:'Platform Saddles',teksaddles:'Tek Saddles',tier1:'Equipment',tier2:'Tier 2 Equipment',cursed1:'Cursed Tier 1',cursed2:'Cursed Tier 2'};
  for(const [group,items]of Object.entries(BLACKSMITH.saddles))for(const [name,item]of Object.entries(items)){if(!item.customBlueprintId)entries.push({group,name,item});}
  for(const [family,tiers]of [['equipment',BLACKSMITH.equipment],['cursed',BLACKSMITH.cursed]])for(const [tier,categories]of Object.entries(tiers||{}))for(const [category,items]of Object.entries(categories))for(const [name,item]of Object.entries(items)){if(!item.customBlueprintId)entries.push({group:family==='cursed'?'cursed'+tier.slice(-1):tier,name,category,item});}
  const libraryOnly=[{"group": "library-only", "name": "Gigadesmodus (Ascendant)", "item": {"materials": {"F": 36763, "M": 13786, "A": 9803, "H": 33699, "B": 13479}}, "stats": {"aliases": ["Gigadesmo", "Gigadesmodus Ascendant"], "itemRating": "28.70", "armor": "74.5"}, "libraryOnly": true}];for(const entry of libraryOnly){entries.push(entry);blueprintStats[entry.name]=entry.stats;}labels['library-only']='Library only · Not for sale';
  const category=panel.querySelector('#blueprintCategory');for(const group of Object.keys(labels).filter(group=>entries.some(e=>e.group===group)))category.add(new Option(labels[group],group));
  const prefsKey = 'blacksmith-internal-items-v1';
  const statFields = [['itemRating','Item Rating'], ['armor','Armor'], ['damage','Damage'], ['durability','Durability']];
  const materialNames = BLACKSMITH.materialsKey;
  const readPrefs = () => JSON.parse(localStorage.getItem(prefsKey) || '{}');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  panel.querySelector('#blueprintCards').before(status);

  const removedDetails=document.createElement('details');
  const removedSummary=document.createElement('summary');removedSummary.textContent='Removed blueprints';
  const removedNote=document.createElement('p');removedNote.className='note';removedNote.textContent='Restore a listing here. Removed blueprints cannot be selected for new orders. Restoring a listing makes it orderable again when it is for sale.';
  const removedList=document.createElement('div');removedDetails.append(removedSummary,removedNote,removedList);removedDetails.hidden=true;panel.querySelector('#blueprintCount').after(removedDetails);
  function hiddenBlueprints(prefs){return Array.isArray(prefs.blueprintLibraryHidden)?prefs.blueprintLibraryHidden.filter(key=>typeof key==='string'):[];}
  const addBlueprint = document.createElement('button');
  addBlueprint.type = 'button';
  addBlueprint.className = 'btn btn-primary';
  addBlueprint.textContent = 'Add blueprint';
  panel.querySelector('.blueprint-search').before(addBlueprint);
  addBlueprint.addEventListener('click', () => {
    const entry = {group: 'library-only', name: '', category: 'Saddles', customId: crypto.randomUUID(), libraryOnly: true, item: {materials: {}}};
    editBlueprint({entry, name: '', stats: {}, materials: {}, edit: addBlueprint}, true);
  });
  function editBlueprint(row, adding = false) {
    const {entry, edit} = row;
    const {name, stats, materials} = row;
    const dialog = document.createElement('dialog');
    dialog.className = 'order-management-dialog';
    dialog.setAttribute('aria-labelledby', 'blueprintEditHeading');
    const form = document.createElement('form');
    dialog.append(form);
    const heading = document.createElement('h2');
    heading.id = 'blueprintEditHeading';
    heading.textContent = adding ? 'Add blueprint' : 'Edit ' + name;
    const help = document.createElement('p');
    help.textContent = 'Leave a field blank to clear it. Recipe and surcharge changes update the price for recipe-priced shop items.';
    form.append(heading, help);
    const custom = adding || !!entry.customId;
    const nameLabel = document.createElement('label');
    const nameInput = document.createElement('input');
    nameInput.className = 'form-control';
    nameInput.required = true;
    nameInput.maxLength = 120;
    nameInput.value = name;
    nameLabel.append(custom ? 'Full blueprint name' : 'Library display name', nameInput);
    form.append(nameLabel);
    let typeInput, forSale, shopGroup, shopCategory;
    if (custom) {
      help.textContent = 'Choose For sale to list this blueprint in the customer shop. Prices use the recipe plus your Tek surcharge.';
      const typeLabel = document.createElement('label');
      typeInput = document.createElement('select');
      typeInput.className = 'form-select';
      for (const type of ['Saddles', 'Platform Saddles', 'Armor', 'Weapons', 'Tools', 'Companion', 'Other']) typeInput.add(new Option(type, type));
      typeInput.value = entry.category || 'Other';
      typeLabel.append('Blueprint type', typeInput);
      form.append(typeLabel);
      const saleLabel = document.createElement('label');
      saleLabel.className = 'check';
      forSale = document.createElement('input');
      forSale.type = 'checkbox';
      forSale.checked = entry.forSale === true;
      saleLabel.append(forSale, 'For sale');
      const saleFields = document.createElement('div');
      const groupLabel = document.createElement('label');
      shopGroup = document.createElement('select');
      shopGroup.className = 'form-select';
      for (const group of ['regular','platform','tier1','tier2','cursed1','cursed2']) shopGroup.add(new Option(labels[group], group));
      shopGroup.value = entry.shopGroup || 'regular';
      const groupCaption=document.createTextNode('Shop section');
      groupLabel.append(groupCaption, shopGroup);
      const categoryLabel = document.createElement('label');
      shopCategory = document.createElement('select');
      shopCategory.className = 'form-select';
      for (const value of ['armor','weapons','tools']) shopCategory.add(new Option(value[0].toUpperCase() + value.slice(1), value));
      shopCategory.value = entry.shopCategory || 'armor';
      categoryLabel.append('Equipment category', shopCategory);
      saleFields.append(groupLabel, categoryLabel);
      function updateSaleFields() {
        const type=typeInput.value;
        const saddleGroup={'Saddles':'regular','Platform Saddles':'platform'}[type];
        const equipmentCategory={'Armor':'armor','Weapons':'weapons','Tools':'tools'}[type];
        for(const option of shopGroup.options){option.hidden=option.disabled=!!equipmentCategory&&['regular','platform'].includes(option.value);}
        if(saddleGroup){shopGroup.value=saddleGroup;shopCategory.value='';}
        else if(equipmentCategory){if(!['tier1','tier2','cursed1','cursed2'].includes(shopGroup.value))shopGroup.value='tier1';shopCategory.value=equipmentCategory;}
        else if(!shopCategory.value)shopCategory.value='armor';
        saleFields.hidden = !forSale.checked;
        groupLabel.hidden = !!saddleGroup;
        groupCaption.textContent=equipmentCategory?'Equipment tier':'Shop section';
        categoryLabel.hidden = !!saddleGroup||!!equipmentCategory||['regular','platform'].includes(shopGroup.value);
      }
      forSale.addEventListener('change', updateSaleFields);
      typeInput.addEventListener('change', updateSaleFields);
      shopGroup.addEventListener('change', updateSaleFields);
      updateSaleFields();
      form.append(saleLabel, saleFields);
    }
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn btn-secondary order-dialog-close';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Close blueprint editor');
    close.addEventListener('click', () => dialog.close());
    const header = document.createElement('div');
    header.className = 'order-dialog-header';
    header.append(heading, close);
    form.prepend(header);

    function numberField(parent, labelText, value, step) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.step = step;
      input.className = 'form-control';
      input.value = value ?? '';
      label.append(labelText, input);
      parent.append(label);
      return input;
    }

    const statInputs = statFields.map(([key, label]) => [key, numberField(form, label, stats[key], 'any')]);
    const notesLabel = document.createElement('label');
    const notes = document.createElement('textarea');
    notes.className = 'form-control';
    notes.rows = 2;
    notes.maxLength = 500;
    notes.value = stats.note || '';
    notesLabel.append('Blueprint notes', notes);
    form.append(notesLabel);

    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Edit recipe materials';
    details.append(summary);
    const materialInputs = new Map();
    const materialFields = document.createElement('div');
    const materialPicker = document.createElement('select');
    materialPicker.className = 'form-select';
    const pickerLabel = document.createElement('label');
    pickerLabel.append('Material to add', materialPicker);
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'btn btn-secondary';
    add.textContent = '+ Add material';
    function addMaterial(code, value) {
      const input = numberField(materialFields, materialNames[code] || code, value, '1');
      input.max = '1000000000';
      materialInputs.set(code, input);
      return input;
    }
    function refreshPicker() {
      const available = Object.keys(materialNames).filter(code => !['D','J','Q'].includes(code) && !materialInputs.has(code));
      materialPicker.replaceChildren(...available.map(code => new Option(materialNames[code], code)));
      add.disabled = materialPicker.disabled = !available.length;
    }
    for (const [code, value] of Object.entries(materials)) addMaterial(code, value);
    refreshPicker();
    add.addEventListener('click', () => {
      if (!materialPicker.value) return;
      const input = addMaterial(materialPicker.value, '');
      refreshPicker();
      input.focus();
    });
    details.append(materialFields, pickerLabel, add);
    form.append(details);
    const surcharge = row.priced || custom ? numberField(form, 'Additional surcharge (Tek)', row.surcharge ?? entry.surcharge ?? 0, '1') : null;
    if (surcharge) surcharge.max = '1000000000';
    const pricePreview = document.createElement('p');
    pricePreview.setAttribute('role', 'status');
    const readMaterials = () => Object.fromEntries([...materialInputs]
      .filter(([, input]) => input.valueAsNumber > 0)
      .map(([code, input]) => [code, input.valueAsNumber]));
    function previewPrice() {
      if (!surcharge) return;
      const materials = readMaterials();
      try {
        pricePreview.textContent = Object.keys(materials).length
          ? 'Shop price: ' + (window.DTJ_PRICING.priceItem(materials).CC.ideal + (surcharge.valueAsNumber || 0)).toLocaleString() + ' Tek'
          : 'Add at least one material to calculate a shop price.';
      } catch (error) {
        pricePreview.textContent = error.message;
      }
    }
    form.addEventListener('input', previewPrice);
    form.append(pricePreview);
    previewPrice();
    details.addEventListener('invalid', () => { details.open = true; }, true);

    const message = document.createElement('p');
    message.setAttribute('role', 'alert');
    const actions = document.createElement('div');
    actions.className = 'order-edit-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn-secondary';
    cancel.textContent = 'Cancel';
    cancel.addEventListener('click', () => dialog.close());
    const save = document.createElement('button');
    save.type = 'submit';
    save.className = 'btn btn-primary';
    save.textContent = 'Save blueprint';
    if(!adding){
      const remove=document.createElement('button');remove.type='button';remove.className='btn btn-secondary';remove.textContent='Remove from library';
      const removeNote=document.createElement('p');removeNote.className='note';removeNote.textContent='Removal takes this blueprint out of the library and all new-order lists. You can restore it under Removed blueprints. Existing orders are retained.';
      form.append(removeNote);
      remove.addEventListener('click',()=>{try{const prefs=readPrefs();prefs.blueprintLibraryHidden=[...new Set([...hiddenBlueprints(prefs),row.key])];localStorage.setItem(prefsKey,JSON.stringify(prefs));window.blacksmithApplyBlueprintAvailability?.(prefs.blueprintLibraryHidden);filter();removedDetails.open=true;dialog.close();status.textContent=name+' removed from the library. You can restore it under Removed blueprints.';}catch(error){message.textContent='Could not remove the blueprint. '+error.message;}});
      actions.append(remove);
    }
    actions.append(cancel, save);
    form.append(message, actions);
    dialog.addEventListener('close', () => {
      dialog.remove();
      (adding ? addBlueprint : row.card.hidden ? panel.querySelector('#blueprintSearch') : edit).focus();
    });
    const readDetails = () => ({
      stats: {...Object.fromEntries(statInputs.filter(([, input]) => input.value !== '')
        .map(([key, input]) => [key, input.value])), note: notes.value.trim()},
      materials: readMaterials(),
      ...(surcharge ? {surcharge: surcharge.valueAsNumber || 0} : {})
    });
    const initialDetails = JSON.stringify(readDetails());
    form.addEventListener('submit', event => {
      event.preventDefault();
      try {
        const fullName = nameInput.value.trim();
        if (!fullName) { nameInput.focus(); throw Error('Enter the full blueprint name.'); }
        const updatedDetails = readDetails();
        const {materials: updatedMaterials} = updatedDetails;
        const detailsChanged = custom || JSON.stringify(updatedDetails) !== initialDetails;
        if (detailsChanged) {
          if (Object.values(updatedMaterials).some(value => !Number.isSafeInteger(value))) {
            throw Error('Enter whole material quantities within the supported number range.');
          }
          if (surcharge && (!custom || forSale.checked) && !Object.keys(updatedMaterials).length) {
            details.open = true;
            throw Error('Enter at least one material to price this item.');
          }
          if (surcharge && Object.keys(updatedMaterials).length) window.DTJ_PRICING.priceItem(updatedMaterials);
        }
        const prefs = readPrefs();
        if (custom) {
          if (/["&<>|]/.test(fullName)) throw Error('Blueprint names cannot contain double quotes, &, <, > or |.');
          if (forSale.checked && window.blacksmithCustomBlueprintConflict({...entry, name: fullName, shopGroup: shopGroup.value, shopCategory: shopCategory.value})) throw Error('That shop item already exists. Edit its existing blueprint, or use a distinct name for this version.');
          const custom = Array.isArray(prefs.customBlueprints) ? prefs.customBlueprints : [];
          const updatedEntry = {...entry, name: fullName, category: typeInput.value, forSale: forSale.checked, shopGroup: shopGroup.value, shopCategory: ['regular','platform'].includes(shopGroup.value) ? '' : shopCategory.value, surcharge: surcharge.valueAsNumber || 0, stats: updatedDetails.stats, item: {materials: updatedMaterials}};
          prefs.customBlueprints = [...custom.filter(item => item.customId !== entry.customId), updatedEntry];
          localStorage.setItem(prefsKey, JSON.stringify(prefs));
          Object.assign(entry, updatedEntry);
          window.blacksmithApplyCustomBlueprints(prefs.customBlueprints);
          if (adding) {
            cards.push(createCard(entry));
            if (![...category.options].some(option => option.value === entry.group)) category.add(new Option(labels[entry.group], entry.group));
            category.value = 'all';
            panel.querySelector('#blueprintSearch').value = '';
          } else renderCard(row);
          filter();
          dialog.close();
          status.textContent = 'Blueprint saved for ' + entry.name + '.';
          return;
        }
        const saved = {...prefs.blueprintEdits?.[row.key], ...(detailsChanged ? updatedDetails : {}), displayName: fullName};
        prefs.blueprintEdits = {...prefs.blueprintEdits, [row.key]: saved};
        localStorage.setItem(prefsKey, JSON.stringify(prefs));
        if (detailsChanged) window.blacksmithApplyBlueprintPricing(prefs.blueprintEdits);
        renderCard(row, saved);
        filter();
        dialog.close();
        status.textContent = 'Blueprint saved for ' + fullName + '.';
      } catch (error) {
        message.textContent = 'Could not save the blueprint. ' + error.message;
      }
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  function renderCard(row, saved) {
    const {entry, card, edit} = row;
    const baseStats = entry.customId ? entry.stats || {} : entry.group.startsWith('cursed') ? {} : blueprintStats[entry.name] || {};
    const name = (typeof saved?.displayName === 'string' && saved.displayName.trim()) || baseStats.displayName || entry.name;
    const stats = saved?.stats ?? baseStats;
    const materials = saved?.materials ?? Object.fromEntries(Object.entries(entry.item.materials || {})
      .filter(([code]) => !['D','J','Q'].includes(code)));
    const priced = !entry.libraryOnly && entry.group !== 'teksaddles' && Number.isFinite(entry.item.tek) && Object.keys(entry.item.materials || {}).some(code => !['D','J','Q'].includes(code));
    const surcharge = saved?.surcharge ?? entry.surcharge ?? entry.item.additionalTek ?? 0;
    Object.assign(row, {name, stats, materials, priced, surcharge, group: entry.customId && entry.forSale ? entry.shopGroup : entry.group});

    const heading = document.createElement('h4');
    heading.textContent = name;
    edit.setAttribute('aria-label', 'Edit ' + name + ' · ' + labels[entry.group]);
    const tag = document.createElement('p');
    tag.className = 'note';
    tag.textContent = (entry.customId && entry.forSale ? 'For sale · ' + labels[entry.shopGroup] : labels[entry.group]) + (entry.category ? ' · ' + entry.category : '');
    card.replaceChildren(heading, tag);
    if (priced || entry.customId && Object.keys(materials).length) {
      const pricing = document.createElement('p');
      pricing.className = 'note';
      pricing.textContent = (entry.customId && !entry.forSale ? 'Calculated price: ' : 'Shop price: ') + (entry.customId ? window.DTJ_PRICING.priceItem(materials).CC.ideal + surcharge : entry.item.tek).toLocaleString() + ' Tek'
        + (surcharge ? ' · Includes ' + surcharge.toLocaleString() + ' Tek surcharge' : '');
      card.append(pricing);
    }

    function appendList(parent, pairs) {
      const list = document.createElement('dl');
      list.className = 'blueprint-materials';
      for (const [label, value] of pairs) {
        const term = document.createElement('dt');
        const definition = document.createElement('dd');
        term.textContent = label;
        definition.textContent = value;
        list.append(term, definition);
      }
      parent.append(list);
    }

    const statsPairs = statFields.filter(([key]) => stats[key] !== undefined)
      .map(([key, label]) => [label, stats[key]]);
    if (statsPairs.length) appendList(card, statsPairs);
    if (stats.note) {
      const note = document.createElement('p');
      note.className = 'note';
      note.textContent = stats.note;
      card.append(note);
    }

    const details = document.createElement('details');
    details.className = 'blueprint-recipe';
    const summary = document.createElement('summary');
    summary.textContent = 'Recipe details';
    details.append(summary);
    const materialPairs = Object.entries(materials).map(([code, value]) => [materialNames[code] || code, value.toLocaleString()]);
    if (materialPairs.length) appendList(details, materialPairs);
    else {
      const note = document.createElement('p');
      note.className = 'note';
      note.textContent = 'No material recipe recorded.';
      details.append(note);
    }

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'btn btn-secondary';
    copy.textContent = 'Copy materials';
    copy.disabled = !materialPairs.length;
    copy.setAttribute('aria-label', 'Copy materials for ' + name + ' · ' + labels[entry.group]);
    copy.addEventListener('click', () => {
      const lines = [name, tag.textContent, 'Materials for 1 item:', ...materialPairs.map(([label, value]) => label + ': ' + value)];
      window.blacksmithCopy(lines.join('\n'), copy, 'Materials copied for ' + name + '!');
    });
    const actions = document.createElement('div');
    actions.className = 'order-edit-actions';
    actions.append(copy, edit);
    card.append(details, actions);
    row.search = [name, entry.name, ...(baseStats.aliases || []), tag.textContent,
      ...materialPairs.map(([label]) => label)].join(' ').toLowerCase();
  }

  let edits;
  try { edits = readPrefs().blueprintEdits || {}; } catch { edits = {}; }
  window.blacksmithApplyBlueprintPricing(edits);
  try { window.blacksmithApplyCustomBlueprints(readPrefs().customBlueprints); } catch {}
  try {
    const custom = readPrefs().customBlueprints;
    if (Array.isArray(custom)) for (const entry of custom) {
      if (entry && typeof entry.customId === 'string' && typeof entry.name === 'string' && entry.item && typeof entry.item.materials === 'object') entries.push({...entry, group: 'library-only', libraryOnly: true});
    }
  } catch { status.textContent = 'Saved blueprints could not be loaded.'; }
  function createCard(entry) {
    const key = entry.customId ? 'custom:' + entry.customId : JSON.stringify([entry.group, entry.category || '', entry.name]);
    const card = document.createElement('article');
    card.className = 'blueprint-card';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'btn btn-secondary';
    edit.textContent = 'Edit';
    const row = {entry, key, card, edit, group: entry.group};
    edit.addEventListener('click', () => editBlueprint(row));
    renderCard(row, edits[key]);
    panel.querySelector('#blueprintCards').append(card);
    return row;
  }
  const cards = entries.map(createCard);
  const categorySections = new Map();
  const categoryOrder = ['regular','platform','teksaddles','tier1','tier2','cursed1','cursed2','library-only'];
  const alphabetic = (a, b) => a.localeCompare(b, undefined, {sensitivity: 'base', numeric: true});
  function filter() {
    let hidden;try{hidden=new Set(hiddenBlueprints(readPrefs()));}catch(_){status.textContent='Removed blueprint settings could not be loaded.';return;}
    const query = panel.querySelector('#blueprintSearch').value.trim().toLowerCase();
    const root = panel.querySelector('#blueprintCards');
    const selected = category.value;
    const groups = [...new Set(cards.map(row => row.group))].sort((a,b) => categoryOrder.indexOf(a) - categoryOrder.indexOf(b));
    category.replaceChildren(new Option('All categories', 'all'), ...groups.map(group => new Option(labels[group], group)));
    category.value = groups.includes(selected) ? selected : 'all';
    let count = 0;
    for (const group of groups) {
      let section = categorySections.get(group);
      if (!section) {
        const element = document.createElement('section');
        element.className = 'blueprint-category';
        const heading = document.createElement('h3');
        heading.id = 'blueprint-category-' + group;
        heading.textContent = labels[group];
        element.setAttribute('aria-labelledby', heading.id);
        const grid = document.createElement('div');
        grid.className = 'blueprint-grid';
        element.append(heading, grid);
        section = {element, grid};
        categorySections.set(group, section);
      }
      let visible = 0;
      for (const row of cards.filter(row => row.group === group).sort((a,b) => alphabetic(a.name,b.name))) {
        row.card.hidden = hidden.has(row.key) || !(category.value === 'all' || group === category.value) || !row.search.includes(query);
        if (!row.card.hidden) { visible++; count++; }
        section.grid.append(row.card);
      }
      section.element.hidden = !visible;
      root.append(section.element);
    }
    for (const [group, section] of categorySections) if (!groups.includes(group)) section.element.hidden = true;
    removedList.replaceChildren();
    const removed=cards.filter(row=>hidden.has(row.key)).sort((a,b)=>alphabetic(a.name,b.name));
    removedDetails.hidden=!removed.length;removedSummary.textContent='Removed blueprints ('+removed.length+')';
    for(const row of removed){const line=document.createElement('p'),restore=document.createElement('button');restore.type='button';restore.className='btn btn-secondary';restore.textContent='Restore '+row.name;restore.setAttribute('aria-label','Restore '+row.name+' · '+labels[row.group]);restore.addEventListener('click',()=>{try{const prefs=readPrefs();prefs.blueprintLibraryHidden=hiddenBlueprints(prefs).filter(key=>key!==row.key);localStorage.setItem(prefsKey,JSON.stringify(prefs));window.blacksmithApplyBlueprintAvailability?.(prefs.blueprintLibraryHidden);filter();status.textContent=row.name+' restored to the library.';panel.querySelector('#blueprintSearch').focus();}catch(error){status.textContent='Could not restore the blueprint. '+error.message;}});line.append(restore);removedList.append(line);}
    panel.querySelector('#blueprintCount').textContent = count + ' recipe' + (count === 1 ? '' : 's') + (count ? '' : ' · No matching recipes.');
  }
  panel.querySelector('#blueprintSearch').addEventListener('input',filter);category.addEventListener('change',filter);filter();
})();
