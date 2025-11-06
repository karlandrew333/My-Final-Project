import "./RoomSelection.css";
import TotalCost from "./TotalCost.jsx";
import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { incrementQuantity, decrementQuantity } from "./Venue";
import { incrementAvQuantity, decrementAvQuantity } from "./Equipment.js";
import { toggleMealSelection } from "./Meal.js";

const Conference = () => {
  const [showItems, setShowItems] = useState(false);
  const [activeTab, setActiveTab] = useState("venue");
  const [numberOfPeople, setNumberOfPeople] = useState(1);
  const mealsItems = useSelector((state) => state.meals);
  const avItems = useSelector((state) => state.av);
  const venueItems = useSelector((state) => state.venue);
  const dispatch = useDispatch();

  const auditoriumItem = venueItems.find(
    (item) => item.name === "Auditorium Hall (Capacity:200)"
  );
  const remainingAuditoriumQuantity = auditoriumItem
    ? 3 - auditoriumItem.quantity
    : 3;

  const handleToggleItems = () => {
    console.log("handleToggleItems called");
    setShowItems(!showItems);
  };

  const modalRef = useRef(null);

  // When the summary modal opens, prevent background scrolling and move focus into the modal.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    if (showItems) {
      document.body.style.overflow = "hidden";
      // add a class so CSS can hide background header/nav while modal open
      document.body.classList.add('modal-open');
      // focus the modal for keyboard users
      setTimeout(() => {
        if (modalRef.current) modalRef.current.focus();
      }, 0);
      // clear any text selection that might highlight background elements
      if (window.getSelection) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount) sel.removeAllRanges();
      }
    }
    return () => {
      document.body.style.overflow = prevOverflow || "auto";
      document.body.classList.remove('modal-open');
    };
  }, [showItems]);

  const handleAddToCart = (index) => {
    if (
      venueItems[index].name === "Auditorium Hall (Capacity:200)" &&
      venueItems[index].quantity >= 3
    ) {
      return;
    }
    dispatch(incrementQuantity(index));
  };

  const handleRemoveFromCart = (index) => {
    if (venueItems[index].quantity > 0) {
      dispatch(decrementQuantity(index));
    }
  };
  const handleIncrementAvQuantity = (index) => {
    dispatch(incrementAvQuantity(index));
  };

  const handleDecrementAvQuantity = (index) => {
    dispatch(decrementAvQuantity(index));
  };

  const handleMealSelection = (index) => {
    // toggle selection for a meal by index
    // (the meals reducer expects the index as payload)
    dispatch(toggleMealSelection(index));
  };

  const calculateTotalCost = (section) => {
    let totalCost = 0;
    if (section === "venue") {
      venueItems.forEach((item) => {
        totalCost += item.cost * item.quantity;
      });
    } else if (section === "av") {
      avItems.forEach((item) => {
        totalCost += item.cost * item.quantity;
      });
    } else if (section === "meals") {
      mealsItems.forEach((item) => {
        if (item.selected) {
          totalCost += item.cost * numberOfPeople;
        }
      });
    }
    return totalCost;
  };
  const venueTotalCost = calculateTotalCost("venue");
  const avTotalCost = calculateTotalCost("av");
  const mealsTotalCost = calculateTotalCost("meals");

  const navigateToProducts = (idType) => {
    // keep backwards-compatible API: accept '#venue' etc or plain names
    const name = idType?.replace?.("#", "") || idType;
    if (["venue", "addons", "meals"].includes(name)) {
      setActiveTab(name === "addons" ? "av" : name === "meals" ? "meals" : "venue");
      // hide details panel if open
      if (showItems) setShowItems(false);
    }
  };

  const totalCosts = {
    venue: venueTotalCost,
    av: avTotalCost,
    meals: mealsTotalCost,
  };

  const getItemsFromTotalCost = () => {
    const items = [];
    venueItems.forEach((item) => {
      if (item.quantity > 0) {
        items.push({ ...item, type: "venue" });
      }
    });
    avItems.forEach((item) => {
      if (
        item.quantity > 0 &&
        !items.some((i) => i.name === item.name && i.type === "av")
      ) {
        items.push({ ...item, type: "av" });
      }
    });
    mealsItems.forEach((item) => {
      if (item.selected) {
        const itemForDisplay = { ...item, type: "meals" };
        if (item.numberOfPeople) {
          itemForDisplay.numberOfPeople = numberOfPeople;
        }
        items.push(itemForDisplay);
      }
    });
    return items;
  };

  const items = getItemsFromTotalCost();

  // helper to format currency values with commas and two decimals
  const formatCurrency = (value) => {
    const num = Number(value) || 0;
    return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  const ItemsDisplay = ({ items }) => {
    console.log(items);
    return (
      <>
        <div className="display_box1">
          {items.length === 0 && <p>No items selected</p>}
          <table className="table_item_data">
            <thead>
              <tr>
                <th>Name</th>
                <th>Unit Cost</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td>{item.name}</td>
                  <td>{'$' + formatCurrency(item.cost)}</td>
                  <td>
                    {item.type === "meals" || item.numberOfPeople
                      ? ` For ${numberOfPeople} people`
                      : item.quantity}
                  </td>
                  <td>
                    {item.type === "meals" || item.numberOfPeople
                      ? '$' + formatCurrency(item.cost * numberOfPeople)
                      : '$' + formatCurrency(item.cost * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  };

  return (
    <>
      <navbar className="navbar_event_conference">
        <div className="company_logo">Conference Expense Planner</div>
        <div className="left_navbar">
          <div className="nav_links">
            <a href="#venue" onClick={(e) => { e.preventDefault(); navigateToProducts("#venue"); }}>
              Venue
            </a>
            <a href="#addons" onClick={(e) => { e.preventDefault(); navigateToProducts("#addons"); }}>
              Add-ons
            </a>
            <a href="#meals" onClick={(e) => { e.preventDefault(); navigateToProducts("#meals"); }}>
              Meals
            </a>
          </div>
          <button
            className="details_button"
            onClick={() => setShowItems(!showItems)}
          >
            Show Details
          </button>
        </div>
      </navbar>
      <div className="main_container">
        {!showItems ? (
          <div className="items-information panels">
            <section id="venue" className={`panel venue_panel ${activeTab === "venue" ? "active" : ""}`}>
              <div className="venue_container container_main">
              <div className="text">
                <h1>Venue Room Selection</h1>
              </div>
              <div className="venue_selection">
                {venueItems.map((item, index) => (
                  <div className="venue_main" key={index}>
                    <div className="img">
                      <img src={item.img} alt={item.name} />
                    </div>
                    <div className="text">{item.name}</div>
                    <div className="item_cost">{'$' + formatCurrency(item.cost)}</div>
                    <div className="button_container">
                      {venueItems[index].name ===
                      "Auditorium Hall (Capacity:200)" ? (
                        <>
                          <button
                            className={
                              venueItems[index].quantity === 0
                                ? "btn btn-warning btn-disabled"
                                : "btn btn-minus btn-warning"
                            }
                            onClick={() => handleRemoveFromCart(index)}
                          >
                            &#8211;
                          </button>
                          <span className="selected_count">
                            {venueItems[index].quantity > 0
                              ? ` ${venueItems[index].quantity}`
                              : "0"}
                          </span>
                          <button
                            className={
                              remainingAuditoriumQuantity === 0
                                ? "btn btn-success btn-disabled"
                                : "btn btn-success btn-plus"
                            }
                            onClick={() => handleAddToCart(index)}
                          >
                            &#43;
                          </button>
                        </>
                      ) : (
                          <div className="button_container">
                          <button
                            className={
                              venueItems[index].quantity === 0
                                ? "btn btn-warning btn-disabled"
                                : "btn btn-warning btn-plus"
                            }
                            onClick={() => handleRemoveFromCart(index)}
                          >
                            &#8211;
                          </button>
                          <span className="selected_count">
                            {venueItems[index].quantity > 0
                              ? ` ${venueItems[index].quantity}`
                              : "0"}
                          </span>
                          <button
                            className={
                              venueItems[index].quantity === 10
                                ? "btn btn-success btn-disabled"
                                : "btn btn-success btn-plus"
                            }
                            onClick={() => handleAddToCart(index)}
                          >
                            &#43;
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="total_cost">Total Cost: {'$' + formatCurrency(venueTotalCost)}</div>
              </div>
            </section>
            
            <section id="addons" className={`panel addons_panel ${activeTab === "av" ? "active" : ""}`}>
              <div className="venue_container container_main">
              <div className="text">
                <h1> Add-ons Selection</h1>
              </div>
              <div className="addons_selection">
                {avItems.map((item, index) => (
                  <div className="av_data venue_main" key={index}>
                    <div className="img">
                      <img src={item.img} alt={item.name} />
                    </div>
                    <div className="text">{item.name}</div>
                    <div className="item_cost">{'$' + formatCurrency(item.cost)}</div>
                    <div className="addons_btn">
                      <button
                        className="btn btn-warning"
                        onClick={() => handleDecrementAvQuantity(index)}
                      >
                        &ndash;
                      </button>
                      <span className="quantity-value">{item.quantity}</span>
                      <button
                        className="btn btn-success"
                        onClick={() => handleIncrementAvQuantity(index)}
                      >
                        &#43;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="total_cost">Total Cost: {'$' + formatCurrency(avTotalCost)}</div>
              </div>
            </section>

            <section id="meals" className={`panel meals_panel ${activeTab === "meals" ? "active" : ""}`}>
              <div className="venue_container container_main">
              <div className="text">
                <h1>Meals Selection</h1>
              </div>

              <div className="input-container venue_selection">
                <label htmlFor="numberOfPeople">
                  <h3>Number of People:</h3>
                </label>
                <input
                  type="number"
                  className="input_box5"
                  id="numberOfPeople"
                  value={numberOfPeople}
                  onChange={(e) => setNumberOfPeople(parseInt(e.target.value))}
                  min="1"
                />
              </div>
              <div className="meal_selection">
                {mealsItems.map((item, index) => {
                  return (
                    <div
                      className="meal_item"
                      key={index}
                      style={{ padding: 15 }}
                    >
                      <div className="meal_image">
                        <img src={item.image} alt={item.name} />
                      </div>
                      <div className="inner">
                        <input
                          type="checkbox"
                          id={`meal_${index}`}
                          checked={item.selected}
                          onChange={() => handleMealSelection(index)}
                        />
                        <label htmlFor={`meal_${index}`}>{item.name}</label>
                      </div>
                      <div className="meal_cost">{'$' + formatCurrency(item.cost)}</div>
                    </div>
                  );
                })}
              </div>
              <div className="total_cost">Total Cost: {'$' + formatCurrency(mealsTotalCost)}</div>
              </div>
            </section>
            {/* empty spacer to keep layout if needed */}
          </div>
        ) : (
          /* Render a full-screen summary modal when showItems is true */
          <div className="summary-modal-overlay" role="dialog" aria-modal="true">
            <div className="summary-modal" ref={modalRef} tabIndex={-1}>
              <header className="summary-header">
                <h1>Conference Event Summary</h1>
                <p className="summary-sub">Your selected items and total cost breakdown</p>
              </header>

              <div className="summary-body">
                <TotalCost
                  totalCosts={totalCosts}
                  handleClick={handleToggleItems}
                  ItemsDisplay={() => <ItemsDisplay items={items} />}
                />
              </div>

              <div className="summary-footer">
                <button className="back-to-selection" onClick={handleToggleItems}>
                  ← Back to Selection
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Conference;