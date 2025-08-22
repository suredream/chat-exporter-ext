document.addEventListener('DOMContentLoaded', async () => {
  console.log("🔵 Settings page loaded");
  
  // Load current settings
  const result = await chrome.storage.sync.get({ defaultAction: 'clipboard' });
  const currentSettings = result;
  
  console.log("🔵 Current settings:", currentSettings);
  
  // Set the current selection
  const currentRadio = document.getElementById(currentSettings.defaultAction);
  if (currentRadio) {
    currentRadio.checked = true;
    currentRadio.closest('.radio-option').classList.add('selected');
  }
  
  // Handle radio option clicks
  document.querySelectorAll('.radio-option').forEach(option => {
    option.addEventListener('click', () => {
      // Remove selected class from all options
      document.querySelectorAll('.radio-option').forEach(opt => 
        opt.classList.remove('selected')
      );
      
      // Add selected class to clicked option
      option.classList.add('selected');
      
      // Check the radio button
      const radio = option.querySelector('input[type="radio"]');
      radio.checked = true;
    });
  });
  
  // Handle radio button changes directly
  document.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', () => {
      // Update visual selection
      document.querySelectorAll('.radio-option').forEach(opt => 
        opt.classList.remove('selected')
      );
      
      if (radio.checked) {
        radio.closest('.radio-option').classList.add('selected');
      }
    });
  });
  
  // Handle save button
  document.getElementById('saveBtn').addEventListener('click', async () => {
    console.log("🔵 Save button clicked");
    
    const selectedRadio = document.querySelector('input[name="defaultAction"]:checked');
    if (!selectedRadio) {
      showStatus('Please select an option', 'error');
      return;
    }
    
    const newSettings = {
      defaultAction: selectedRadio.value
    };
    
    console.log("🔵 Saving settings:", newSettings);
    
    try {
      await chrome.storage.sync.set(newSettings);
      showStatus('Settings saved successfully!', 'success');
      console.log("✅ Settings saved");
    } catch (error) {
      console.error("❌ Error saving settings:", error);
      showStatus('Error saving settings', 'error');
    }
  });
});

function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  status.style.display = 'block';
  
  // Hide after 3 seconds
  setTimeout(() => {
    status.style.display = 'none';
  }, 3000);
}