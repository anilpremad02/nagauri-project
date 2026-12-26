

import "../styles/Notification.css";


function Notification(){
  return (
    <main className="notifPage">
      <div className="notifInner">
       
        <div className="notifHeader">
          <h1 className="notifTitle">Notifications</h1>

          
            <button type="button" className="notifDeleteAll" >
              <i className="bi bi-trash-fill"></i> Delete All
            </button>
        
        </div>

       
          <div className="notifEmpty">
            <i className="bi bi-bell-fill"></i>
            <p>No notifications yet</p>
          </div>
       

      </div>
    </main>
  );
}

export default Notification;